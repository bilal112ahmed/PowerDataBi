export const mockMembers = [
  {
    id: 1,
    member_full_name: "Samroze Ali",
    role_name: "Owner",
    joined_at: "Nov 10, 2025 10:48 PM",
    is_active: true,
    member_email: "k224187@nu.edu.pk",
    member_profile_image: null,
  },
  {
    id: 2,
    member_full_name: "John Doe",
    role_name: "Member",
    joined_at: "Nov 13, 2025 07:16 PM",
    is_active: true,
    member_email: "john.doe@example.com",
    member_profile_image: null,
  },
  {
    id: 3,
    member_full_name: "Jane Smith",
    role_name: "Analyst",
    joined_at: "Nov 15, 2025 02:30 PM",
    is_active: false,
    member_email: "jane.smith@example.com",
    member_profile_image: null,
  },
];

export const mockInvitations = [
  {
    id: 1,
    email: "k224187@nu.edu.pk",
    role: "Member",
    invited_by: "Samroze Ali",
    is_used: true,
    expires_at: "Nov 18, 2025 07:06 PM",
    created_at: "Nov 11, 2025 07:06 PM",
    is_valid: false,
  },
  {
    id: 2,
    email: "new.user@example.com",
    role: "Analyst",
    invited_by: "Samroze Ali",
    is_used: false,
    expires_at: "Nov 25, 2025 10:00 AM",
    created_at: "Nov 18, 2025 10:00 AM",
    is_valid: true,
  },
];
