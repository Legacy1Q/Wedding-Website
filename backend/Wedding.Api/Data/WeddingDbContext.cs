using Microsoft.EntityFrameworkCore;

namespace Wedding.Api.Data;

internal sealed class WeddingDbContext(DbContextOptions<WeddingDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Subcategory> Subcategories => Set<Subcategory>();
    public DbSet<Invitation> Invitations => Set<Invitation>();
    public DbSet<InvitedAdult> InvitedAdults => Set<InvitedAdult>();
    public DbSet<RsvpSubmission> RsvpSubmissions => Set<RsvpSubmission>();
    public DbSet<RsvpAdultResponse> RsvpAdultResponses => Set<RsvpAdultResponse>();
    public DbSet<ReviewRecord> ReviewRecords => Set<ReviewRecord>();
    public DbSet<SynchronizationJob> SynchronizationJobs => Set<SynchronizationJob>();
    public DbSet<EmailDeliveryJob> EmailDeliveryJobs => Set<EmailDeliveryJob>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ConfigureInvitations(modelBuilder);
        ConfigureResponses(modelBuilder);
        ConfigureJobs(modelBuilder);
    }

    private static void ConfigureInvitations(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>(entity =>
        {
            entity.Property(x => x.Name).HasMaxLength(80);
            entity.HasIndex(x => x.Name).IsUnique();
            entity.HasData(
                new Category { Id = new Guid("10000000-0000-0000-0000-000000000001"), Name = "Church" },
                new Category { Id = new Guid("10000000-0000-0000-0000-000000000002"), Name = "Friends" },
                new Category { Id = new Guid("10000000-0000-0000-0000-000000000003"), Name = "Family" });
        });

        modelBuilder.Entity<Subcategory>(entity =>
        {
            entity.Property(x => x.Name).HasMaxLength(120);
            entity.HasOne<Category>().WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
            entity.HasAlternateKey(x => new { x.CategoryId, x.Id });
            entity.HasIndex(x => new { x.CategoryId, x.Name }).IsUnique();
        });

        modelBuilder.Entity<Invitation>(entity =>
        {
            entity.Property(x => x.HouseholdName).HasMaxLength(180);
            entity.Property(x => x.Notes).HasMaxLength(2000);
            entity.Property(x => x.Status).HasConversion<string>().HasMaxLength(24)
                .HasDefaultValue(InvitationStatus.Pending);
            entity.Property(x => x.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.Property(x => x.UpdatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.HasOne<Category>().WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Subcategory>().WithMany()
                .HasForeignKey(x => new { x.CategoryId, x.SubcategoryId })
                .HasPrincipalKey(x => new { x.CategoryId, x.Id })
                .OnDelete(DeleteBehavior.Restrict);
            entity.ToTable(table => table.HasCheckConstraint("CK_Invitations_Allowance", """
                "OriginalInvitedCount" >= 0
                AND ("MaxInvitedAdults" IS NULL OR "MaxInvitedAdults" BETWEEN 0 AND "OriginalInvitedCount")
                AND ("MaxInvitedChildren" IS NULL OR "MaxInvitedChildren" BETWEEN 0 AND "OriginalInvitedCount")
                AND ("MaxInvitedAdults" IS NULL OR "MaxInvitedChildren" IS NULL
                    OR "MaxInvitedAdults"::bigint + "MaxInvitedChildren" = "OriginalInvitedCount")
                """));
        });

        modelBuilder.Entity<InvitedAdult>(entity =>
        {
            entity.Property(x => x.FirstName).HasMaxLength(100);
            entity.Property(x => x.LastName).HasMaxLength(100);
            entity.Property(x => x.NormalizedName).HasMaxLength(256);
            entity.Property(x => x.AttendanceStatus).HasConversion<string>().HasMaxLength(24)
                .HasDefaultValue(AttendanceStatus.Pending);
            entity.HasOne<Invitation>().WithMany().HasForeignKey(x => x.InvitationId).OnDelete(DeleteBehavior.Restrict);
            // Names can repeat across households; matching must handle that ambiguity.
            entity.HasIndex(x => x.NormalizedName);
        });
    }

    private static void ConfigureResponses(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RsvpSubmission>(entity =>
        {
            entity.Property(x => x.ContactEmail).HasMaxLength(254);
            entity.Property(x => x.ContactPhone).HasMaxLength(40);
            entity.Property(x => x.ChildrenDietaryRestrictions).HasMaxLength(1000);
            entity.Property(x => x.PersonalMessage).HasMaxLength(2000);
            entity.Property(x => x.MatchingStatus).HasConversion<string>().HasMaxLength(24)
                .HasDefaultValue(MatchingStatus.Pending);
            entity.Property(x => x.ReviewStatus).HasConversion<string>().HasMaxLength(24)
                .HasDefaultValue(ReviewStatus.Pending);
            entity.Property(x => x.SubmittedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.Property(x => x.UpdatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
            entity.HasOne<Invitation>().WithMany().HasForeignKey(x => x.InvitationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(x => new { x.ReviewStatus, x.SubmittedAt });
            entity.HasIndex(x => x.InvitationId, "IX_RsvpSubmissions_ApprovedInvitation").IsUnique()
                .HasFilter("\"ReviewStatus\" = 'Approved'");
            entity.ToTable(table =>
            {
                table.HasCheckConstraint("CK_RsvpSubmissions_Contact", """
                    num_nonnulls("ContactEmail", "ContactPhone") = 1
                    AND COALESCE(btrim("ContactEmail"), btrim("ContactPhone")) <> ''
                    """);
                table.HasCheckConstraint("CK_RsvpSubmissions_Children", """
                    "ReportedInvitedChildren" >= 0
                    AND "ReportedAttendingChildren" BETWEEN 0 AND "ReportedInvitedChildren"
                    AND ("ReportedAttendingChildren" > 0 OR "ChildrenDietaryRestrictions" IS NULL)
                    """);
                table.HasCheckConstraint("CK_RsvpSubmissions_Approval", """
                    ("ReviewStatus" = 'Approved' AND "InvitationId" IS NOT NULL
                        AND "ApprovedAdultCount" IS NOT NULL AND "ApprovedAdultCount" >= 0
                        AND "ApprovedChildCount" IS NOT NULL AND "ApprovedChildCount" BETWEEN 0 AND "ReportedAttendingChildren")
                    OR ("ReviewStatus" <> 'Approved' AND "ApprovedAdultCount" IS NULL AND "ApprovedChildCount" IS NULL)
                    """);
            });
        });

        modelBuilder.Entity<RsvpAdultResponse>(entity =>
        {
            entity.Property(x => x.FirstName).HasMaxLength(100);
            entity.Property(x => x.LastName).HasMaxLength(100);
            entity.Property(x => x.Attendance).HasConversion<string>().HasMaxLength(24);
            entity.Property(x => x.DietaryRestrictions).HasMaxLength(1000);
            entity.HasOne<RsvpSubmission>().WithMany().HasForeignKey(x => x.SubmissionId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<InvitedAdult>().WithMany().HasForeignKey(x => x.MatchedGuestId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(x => new { x.SubmissionId, x.MatchedGuestId }).IsUnique();
            entity.ToTable(table => table.HasCheckConstraint("CK_RsvpAdultResponses_Attendance", """
                "Attendance" IN ('Accepted', 'Declined')
                AND ("Attendance" = 'Accepted' OR "DietaryRestrictions" IS NULL)
                """));
        });

        modelBuilder.Entity<ReviewRecord>(entity =>
        {
            entity.Property(x => x.Reason).HasMaxLength(500);
            entity.Property(x => x.Status).HasConversion<string>().HasMaxLength(24)
                .HasDefaultValue(ReviewStatus.Pending);
            entity.Property(x => x.AdministratorDecision).HasMaxLength(120);
            entity.Property(x => x.ResolutionNotes).HasMaxLength(2000);
            entity.HasOne<RsvpSubmission>().WithMany().HasForeignKey(x => x.SubmissionId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureJobs(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<SynchronizationJob>(entity =>
        {
            entity.Property(x => x.Status).HasConversion<string>().HasMaxLength(24).HasDefaultValue(JobStatus.Pending);
            entity.Property(x => x.ErrorInformation).HasMaxLength(1000);
            entity.HasOne<Invitation>().WithMany().HasForeignKey(x => x.InvitationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(x => new { x.Status, x.LastAttemptAt });
            entity.ToTable(table => table.HasCheckConstraint("CK_SynchronizationJobs_Attempts", "\"AttemptCount\" >= 0"));
        });

        modelBuilder.Entity<EmailDeliveryJob>(entity =>
        {
            entity.Property(x => x.Type).HasConversion<string>().HasMaxLength(32);
            entity.Property(x => x.Status).HasConversion<string>().HasMaxLength(24).HasDefaultValue(JobStatus.Pending);
            entity.HasOne<RsvpSubmission>().WithMany().HasForeignKey(x => x.SubmissionId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(x => new { x.Status, x.LastAttemptAt });
            entity.ToTable(table => table.HasCheckConstraint("CK_EmailDeliveryJobs_Attempts", "\"AttemptCount\" >= 0"));
        });
    }
}
