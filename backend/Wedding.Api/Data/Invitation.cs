namespace Wedding.Api.Data;

internal enum InvitationStatus { Pending, Sent, Cancelled }
internal enum AttendanceStatus { Pending, Accepted, Declined }

internal sealed class Category
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
}

internal sealed class Subcategory
{
    public Guid Id { get; set; }
    public Guid CategoryId { get; set; }
    public required string Name { get; set; }
}

internal sealed class Invitation
{
    public Guid Id { get; set; }
    public required string HouseholdName { get; set; }
    public Guid CategoryId { get; set; }
    public Guid? SubcategoryId { get; set; }
    public int OriginalInvitedCount { get; set; }
    public int? MaxInvitedAdults { get; set; }
    public int? MaxInvitedChildren { get; set; }
    public InvitationStatus Status { get; set; }
    public string? Notes { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}

internal sealed class InvitedAdult
{
    public Guid Id { get; set; }
    public Guid InvitationId { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public required string NormalizedName { get; set; }
    public AttendanceStatus AttendanceStatus { get; set; }
}
