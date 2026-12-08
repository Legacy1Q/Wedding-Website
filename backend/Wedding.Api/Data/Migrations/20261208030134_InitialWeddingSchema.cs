using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Wedding.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialWeddingSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Subcategories",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Subcategories", x => x.Id);
                    table.UniqueConstraint("AK_Subcategories_CategoryId_Id", x => new { x.CategoryId, x.Id });
                    table.ForeignKey(
                        name: "FK_Subcategories_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Invitations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    HouseholdName = table.Column<string>(type: "character varying(180)", maxLength: 180, nullable: false),
                    CategoryId = table.Column<Guid>(type: "uuid", nullable: false),
                    SubcategoryId = table.Column<Guid>(type: "uuid", nullable: true),
                    OriginalInvitedCount = table.Column<int>(type: "integer", nullable: false),
                    MaxInvitedAdults = table.Column<int>(type: "integer", nullable: true),
                    MaxInvitedChildren = table.Column<int>(type: "integer", nullable: true),
                    Status = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending"),
                    Notes = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Invitations", x => x.Id);
                    table.CheckConstraint("CK_Invitations_Allowance", "\"OriginalInvitedCount\" >= 0\nAND (\"MaxInvitedAdults\" IS NULL OR \"MaxInvitedAdults\" BETWEEN 0 AND \"OriginalInvitedCount\")\nAND (\"MaxInvitedChildren\" IS NULL OR \"MaxInvitedChildren\" BETWEEN 0 AND \"OriginalInvitedCount\")\nAND (\"MaxInvitedAdults\" IS NULL OR \"MaxInvitedChildren\" IS NULL\n    OR \"MaxInvitedAdults\"::bigint + \"MaxInvitedChildren\" = \"OriginalInvitedCount\")");
                    table.ForeignKey(
                        name: "FK_Invitations_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Invitations_Subcategories_CategoryId_SubcategoryId",
                        columns: x => new { x.CategoryId, x.SubcategoryId },
                        principalTable: "Subcategories",
                        principalColumns: new[] { "CategoryId", "Id" },
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "InvitedAdults",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    InvitationId = table.Column<Guid>(type: "uuid", nullable: false),
                    FirstName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    LastName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    NormalizedName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    AttendanceStatus = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InvitedAdults", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InvitedAdults_Invitations_InvitationId",
                        column: x => x.InvitationId,
                        principalTable: "Invitations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RsvpSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    InvitationId = table.Column<Guid>(type: "uuid", nullable: true),
                    ContactEmail = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: true),
                    ContactPhone = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                    ReportedInvitedChildren = table.Column<int>(type: "integer", nullable: false),
                    ReportedAttendingChildren = table.Column<int>(type: "integer", nullable: false),
                    ChildrenDietaryRestrictions = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    PersonalMessage = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    MatchingStatus = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending"),
                    ReviewStatus = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending"),
                    ApprovedAdultCount = table.Column<int>(type: "integer", nullable: true),
                    ApprovedChildCount = table.Column<int>(type: "integer", nullable: true),
                    SubmittedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP"),
                    UpdatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false, defaultValueSql: "CURRENT_TIMESTAMP")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RsvpSubmissions", x => x.Id);
                    table.CheckConstraint("CK_RsvpSubmissions_Approval", "(\"ReviewStatus\" = 'Approved' AND \"InvitationId\" IS NOT NULL\n    AND \"ApprovedAdultCount\" IS NOT NULL AND \"ApprovedAdultCount\" >= 0\n    AND \"ApprovedChildCount\" IS NOT NULL AND \"ApprovedChildCount\" BETWEEN 0 AND \"ReportedAttendingChildren\")\nOR (\"ReviewStatus\" <> 'Approved' AND \"ApprovedAdultCount\" IS NULL AND \"ApprovedChildCount\" IS NULL)");
                    table.CheckConstraint("CK_RsvpSubmissions_Children", "\"ReportedInvitedChildren\" >= 0\nAND \"ReportedAttendingChildren\" BETWEEN 0 AND \"ReportedInvitedChildren\"\nAND (\"ReportedAttendingChildren\" > 0 OR \"ChildrenDietaryRestrictions\" IS NULL)");
                    table.CheckConstraint("CK_RsvpSubmissions_Contact", "num_nonnulls(\"ContactEmail\", \"ContactPhone\") = 1\nAND COALESCE(btrim(\"ContactEmail\"), btrim(\"ContactPhone\")) <> ''");
                    table.ForeignKey(
                        name: "FK_RsvpSubmissions_Invitations_InvitationId",
                        column: x => x.InvitationId,
                        principalTable: "Invitations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "SynchronizationJobs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    InvitationId = table.Column<Guid>(type: "uuid", nullable: false),
                    Status = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending"),
                    AttemptCount = table.Column<int>(type: "integer", nullable: false),
                    LastAttemptAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ErrorInformation = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SynchronizationJobs", x => x.Id);
                    table.CheckConstraint("CK_SynchronizationJobs_Attempts", "\"AttemptCount\" >= 0");
                    table.ForeignKey(
                        name: "FK_SynchronizationJobs_Invitations_InvitationId",
                        column: x => x.InvitationId,
                        principalTable: "Invitations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "EmailDeliveryJobs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SubmissionId = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    Status = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending"),
                    AttemptCount = table.Column<int>(type: "integer", nullable: false),
                    LastAttemptAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmailDeliveryJobs", x => x.Id);
                    table.CheckConstraint("CK_EmailDeliveryJobs_Attempts", "\"AttemptCount\" >= 0");
                    table.ForeignKey(
                        name: "FK_EmailDeliveryJobs_RsvpSubmissions_SubmissionId",
                        column: x => x.SubmissionId,
                        principalTable: "RsvpSubmissions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ReviewRecords",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SubmissionId = table.Column<Guid>(type: "uuid", nullable: false),
                    Reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Status = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false, defaultValue: "Pending"),
                    AdministratorDecision = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                    ResolutionNotes = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    ResolvedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ReviewRecords", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ReviewRecords_RsvpSubmissions_SubmissionId",
                        column: x => x.SubmissionId,
                        principalTable: "RsvpSubmissions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RsvpAdultResponses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    SubmissionId = table.Column<Guid>(type: "uuid", nullable: false),
                    MatchedGuestId = table.Column<Guid>(type: "uuid", nullable: true),
                    FirstName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    LastName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Attendance = table.Column<string>(type: "character varying(24)", maxLength: 24, nullable: false),
                    DietaryRestrictions = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RsvpAdultResponses", x => x.Id);
                    table.CheckConstraint("CK_RsvpAdultResponses_Attendance", "\"Attendance\" IN ('Accepted', 'Declined')\nAND (\"Attendance\" = 'Accepted' OR \"DietaryRestrictions\" IS NULL)");
                    table.ForeignKey(
                        name: "FK_RsvpAdultResponses_InvitedAdults_MatchedGuestId",
                        column: x => x.MatchedGuestId,
                        principalTable: "InvitedAdults",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_RsvpAdultResponses_RsvpSubmissions_SubmissionId",
                        column: x => x.SubmissionId,
                        principalTable: "RsvpSubmissions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Name" },
                values: new object[,]
                {
                    { new Guid("10000000-0000-0000-0000-000000000001"), "Church" },
                    { new Guid("10000000-0000-0000-0000-000000000002"), "Friends" },
                    { new Guid("10000000-0000-0000-0000-000000000003"), "Family" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Categories_Name",
                table: "Categories",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EmailDeliveryJobs_Status_LastAttemptAt",
                table: "EmailDeliveryJobs",
                columns: new[] { "Status", "LastAttemptAt" });

            migrationBuilder.CreateIndex(
                name: "IX_EmailDeliveryJobs_SubmissionId",
                table: "EmailDeliveryJobs",
                column: "SubmissionId");

            migrationBuilder.CreateIndex(
                name: "IX_Invitations_CategoryId_SubcategoryId",
                table: "Invitations",
                columns: new[] { "CategoryId", "SubcategoryId" });

            migrationBuilder.CreateIndex(
                name: "IX_InvitedAdults_InvitationId",
                table: "InvitedAdults",
                column: "InvitationId");

            migrationBuilder.CreateIndex(
                name: "IX_InvitedAdults_NormalizedName",
                table: "InvitedAdults",
                column: "NormalizedName");

            migrationBuilder.CreateIndex(
                name: "IX_ReviewRecords_SubmissionId",
                table: "ReviewRecords",
                column: "SubmissionId");

            migrationBuilder.CreateIndex(
                name: "IX_RsvpAdultResponses_MatchedGuestId",
                table: "RsvpAdultResponses",
                column: "MatchedGuestId");

            migrationBuilder.CreateIndex(
                name: "IX_RsvpAdultResponses_SubmissionId_MatchedGuestId",
                table: "RsvpAdultResponses",
                columns: new[] { "SubmissionId", "MatchedGuestId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RsvpSubmissions_ApprovedInvitation",
                table: "RsvpSubmissions",
                column: "InvitationId",
                unique: true,
                filter: "\"ReviewStatus\" = 'Approved'");

            migrationBuilder.CreateIndex(
                name: "IX_RsvpSubmissions_ReviewStatus_SubmittedAt",
                table: "RsvpSubmissions",
                columns: new[] { "ReviewStatus", "SubmittedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_Subcategories_CategoryId_Name",
                table: "Subcategories",
                columns: new[] { "CategoryId", "Name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SynchronizationJobs_InvitationId",
                table: "SynchronizationJobs",
                column: "InvitationId");

            migrationBuilder.CreateIndex(
                name: "IX_SynchronizationJobs_Status_LastAttemptAt",
                table: "SynchronizationJobs",
                columns: new[] { "Status", "LastAttemptAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "EmailDeliveryJobs");

            migrationBuilder.DropTable(
                name: "ReviewRecords");

            migrationBuilder.DropTable(
                name: "RsvpAdultResponses");

            migrationBuilder.DropTable(
                name: "SynchronizationJobs");

            migrationBuilder.DropTable(
                name: "InvitedAdults");

            migrationBuilder.DropTable(
                name: "RsvpSubmissions");

            migrationBuilder.DropTable(
                name: "Invitations");

            migrationBuilder.DropTable(
                name: "Subcategories");

            migrationBuilder.DropTable(
                name: "Categories");
        }
    }
}
