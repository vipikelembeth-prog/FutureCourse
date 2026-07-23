using FutureCourse.Application.Services;
using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;
using Xunit;

namespace FutureCourse.Tests;

public class QuizServiceMapToRecommendationsTests
{
    private static Course MakeCourse(int id, string stream, CourseCategory category, string name) => new()
    {
        Id = id,
        Stream = stream,
        Category = category,
        Name = name,
        SalaryRange = "5-10 LPA"
    };

    [Fact]
    public void TopStream_GetsTwoSlots_SecondStream_GetsOneSlot()
    {
        var scores = new Dictionary<string, (int score, int max)>
        {
            ["Science-PCM"] = (27, 30),
            ["Commerce"] = (15, 30),
        };
        var courses = new List<Course>
        {
            MakeCourse(1, "Science-PCM", CourseCategory.Engineering, "B.Tech CS"),
            MakeCourse(2, "Science-PCM", CourseCategory.Science, "B.Sc Physics"),
            MakeCourse(3, "Commerce", CourseCategory.Commerce, "B.Com"),
        };

        var result = QuizService.MapToRecommendations(scores, courses);

        Assert.Equal(3, result.Count);
        Assert.Equal(2, result.Count(r => r.Category == "Science-PCM"));
        Assert.Equal(1, result.Count(r => r.Category == "Commerce"));
    }

    [Fact]
    public void NeverReturnsDuplicateCourseIds()
    {
        // Regression test for Bug 6 — same course showing up twice in recommendations
        var scores = new Dictionary<string, (int score, int max)>
        {
            ["Math"] = (20, 30),
            ["Analytical"] = (25, 30),
        };
        var courses = new List<Course>
        {
            MakeCourse(1, "Science-PCM", CourseCategory.Engineering, "B.Tech CS"),
            MakeCourse(2, "Science-PCM", CourseCategory.Engineering, "B.Tech Mech"),
            MakeCourse(3, "Science-PCM", CourseCategory.Science, "B.Sc Physics"),
        };

        var result = QuizService.MapToRecommendations(scores, courses);

        var ids = result.Select(r => r.CourseId).ToList();
        Assert.Equal(ids.Count, ids.Distinct().Count());
    }

    [Fact]
    public void UnmappedCategory_IsIgnored_DoesNotCrash()
    {
        var scores = new Dictionary<string, (int score, int max)>
        {
            ["UnknownCategory"] = (10, 10),
        };
        var courses = new List<Course>
        {
            MakeCourse(1, "Science-PCM", CourseCategory.Engineering, "B.Tech CS"),
        };

        var result = QuizService.MapToRecommendations(scores, courses);

        Assert.Empty(result);
    }

    [Fact]
    public void NoCourses_ReturnsEmptyList()
    {
        var scores = new Dictionary<string, (int score, int max)> { ["Science-PCM"] = (10, 10) };

        var result = QuizService.MapToRecommendations(scores, new List<Course>());

        Assert.Empty(result);
    }

    [Fact]
    public void NeverReturnsMoreThanThreeRecommendations()
    {
        var scores = new Dictionary<string, (int score, int max)> { ["Science-PCM"] = (30, 30) };
        var courses = new List<Course>
        {
            MakeCourse(1, "Science-PCM", CourseCategory.Engineering, "A"),
            MakeCourse(2, "Science-PCM", CourseCategory.Science, "B"),
            MakeCourse(3, "Science-PCM", CourseCategory.Design, "C"),
            MakeCourse(4, "Science-PCM", CourseCategory.Medicine, "D"),
        };

        var result = QuizService.MapToRecommendations(scores, courses);

        Assert.True(result.Count <= 3);
    }
}
