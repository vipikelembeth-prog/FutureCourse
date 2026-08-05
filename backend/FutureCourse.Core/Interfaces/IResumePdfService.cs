using FutureCourse.Core.DTOs.Resume;

namespace FutureCourse.Core.Interfaces;

public interface IResumePdfService
{
    byte[] Generate(ResumeDto resume);
}
