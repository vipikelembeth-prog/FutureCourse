using FutureCourse.Core.DTOs.Resume;

namespace FutureCourse.Core.Interfaces;

public interface IResumeService
{
    Task<ResumeDto?> BuildResumeAsync(int studentId, string studentName, string studentEmail);
}
