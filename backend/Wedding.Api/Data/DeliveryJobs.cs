namespace Wedding.Api.Data;

internal enum JobStatus { Pending, Processing, Succeeded, Failed }
internal enum EmailType { Acknowledgment, Approval, Modification, ModificationLink, AdministratorNotice, ReviewRequired }

internal sealed class SynchronizationJob
{
    public Guid Id { get; set; }
    public Guid InvitationId { get; set; }
    public JobStatus Status { get; set; }
    public int AttemptCount { get; set; }
    public DateTimeOffset? LastAttemptAt { get; set; }
    public string? ErrorInformation { get; set; }
}

internal sealed class EmailDeliveryJob
{
    public Guid Id { get; set; }
    public Guid SubmissionId { get; set; }
    public required EmailType Type { get; set; }
    public JobStatus Status { get; set; }
    public int AttemptCount { get; set; }
    public DateTimeOffset? LastAttemptAt { get; set; }
}
