using FutureCourse.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace FutureCourse.Infrastructure.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CollegeSuggestion> CollegeSuggestions => Set<CollegeSuggestion>();
    public DbSet<QuizQuestion> QuizQuestions => Set<QuizQuestion>();
    public DbSet<QuizAnswerOption> QuizAnswerOptions => Set<QuizAnswerOption>();
    public DbSet<QuizResult> QuizResults => Set<QuizResult>();
    public DbSet<CounselorAssignment> CounselorAssignments => Set<CounselorAssignment>();
    public DbSet<CounselorRecommendation> CounselorRecommendations => Set<CounselorRecommendation>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.HasQueryFilter(u => !u.IsDeleted);
        });

        modelBuilder.Entity<Course>(e =>
        {
            e.HasQueryFilter(c => !c.IsDeleted);
        });

        modelBuilder.Entity<CollegeSuggestion>(e =>
        {
            e.HasQueryFilter(c => !c.IsDeleted);
            e.HasOne(c => c.Course).WithMany(c => c.CollegeSuggestions).HasForeignKey(c => c.CourseId);
        });

        modelBuilder.Entity<QuizQuestion>(e =>
        {
            e.HasQueryFilter(q => !q.IsDeleted);
        });

        modelBuilder.Entity<QuizAnswerOption>(e =>
        {
            e.HasQueryFilter(a => !a.Question.IsDeleted);
        });

        modelBuilder.Entity<QuizResult>(e =>
        {
            e.HasQueryFilter(q => !q.IsDeleted);
            e.HasOne(q => q.Student).WithMany(u => u.QuizResults).HasForeignKey(q => q.StudentId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CounselorAssignment>(e =>
        {
            e.HasQueryFilter(c => !c.IsDeleted);
            e.HasOne(c => c.Counselor).WithMany().HasForeignKey(c => c.CounselorId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(c => c.Student).WithMany(u => u.CounselorAssignments).HasForeignKey(c => c.StudentId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<CounselorRecommendation>(e =>
        {
            e.HasQueryFilter(c => !c.IsDeleted);
            e.HasOne(c => c.Counselor).WithMany().HasForeignKey(c => c.CounselorId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(c => c.Student).WithMany().HasForeignKey(c => c.StudentId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Notification>(e =>
        {
            e.HasQueryFilter(n => !n.User!.IsDeleted);
            e.HasOne(n => n.User).WithMany().HasForeignKey(n => n.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<RefreshToken>(e =>
        {
            e.HasIndex(r => r.Token).IsUnique();
            e.HasOne(r => r.User).WithMany().HasForeignKey(r => r.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}
