using FutureCourse.Core.Entities;

namespace FutureCourse.Core.Interfaces;

public interface ICounselorRepository
{
    Task<IEnumerable<CounselorAssignment>> GetAssignmentsByCounselorAsync(int counselorId);
    Task<CounselorAssignment> AssignStudentAsync(CounselorAssignment assignment);
    Task<(CounselorRecommendation Recommendation, bool IsNew)> AddRecommendationAsync(CounselorRecommendation recommendation);
    Task<IEnumerable<CounselorRecommendation>> GetRecommendationsForStudentAsync(int studentId);
}
