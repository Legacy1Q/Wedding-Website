namespace Wedding.Api.Data;

internal enum MatchingStatus { Pending, Matched, Unmatched, Ambiguous }
internal enum ReviewStatus { Pending, NeedsReview, Approved, Rejected }
internal enum AttendanceResponse { Accepted, Declined }

internal sealed class RsvpSubmission
{
    public Guid Id { get; set; }
    public Guid? InvitationId { get; set; }
    public string? ContactEmail { get; set; }
    public string? ContactPhone { get; set; }
    public int ReportedInvitedChildren { get; set; }
    public int ReportedAttendingChildren { get; set; }
    public string? ChildrenDietaryRestrictions { get; set; }
    public string? PersonalMessage { get; set; }
    public MatchingStatus MatchingStatus { get; set; }
    public ReviewStatus ReviewStatus { get; set; }
    public int? ApprovedAdultCount { get; set; }
    public int? ApprovedChildCount { get; set; }
    public DateTimeOffset SubmittedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}

internal sealed class RsvpAdultResponse
{
    public Guid Id { get; set; }
    public Guid SubmissionId { get; set; }
    public Guid? MatchedGuestId { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public required AttendanceResponse Attendance { get; set; }
    public string? DietaryRestrictions { get; set; }
}

internal sealed class ReviewRecord
{
    public Guid Id { get; set; }
    public Guid SubmissionId { get; set; }
    public required string Reason { get; set; }
    public ReviewStatus Status { get; set; }
    public string? AdministratorDecision { get; set; }
    public string? ResolutionNotes { get; set; }
    public DateTimeOffset? ResolvedAt { get; set; }
}
