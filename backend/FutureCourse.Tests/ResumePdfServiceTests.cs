using FutureCourse.Core.DTOs.Resume;
using FutureCourse.Infrastructure.Services;
using QuestPDF.Infrastructure;
using Xunit;

namespace FutureCourse.Tests;

public class ResumePdfServiceTests
{
    static ResumePdfServiceTests() => QuestPDF.Settings.License = LicenseType.Community;

    [Fact]
    public void Generate_ProducesNonEmptyPdfBytes()
    {
        var resume = new ResumeDto
        {
            FullName = "Test Student",
            Email = "test@example.com",
            CareerObjective = "A motivated student seeking a career in Engineering.",
            TopCareer = "Engineering",
            InterestProfile = [new ResumeCategoryDto { Category = "Engineering", MatchPercent = 90 }],
            RecommendedCareers = [new ResumeRecommendationDto { CourseName = "B.Tech CS", MatchPercent = 90, SalaryRange = "5-10 LPA" }],
            TargetExams = ["JEE Main"],
            SkillsToLearn = ["Mathematics"]
        };

        var bytes = new ResumePdfService().Generate(resume);

        Assert.NotEmpty(bytes);
        Assert.Equal("%PDF", System.Text.Encoding.ASCII.GetString(bytes, 0, 4));
    }
}
