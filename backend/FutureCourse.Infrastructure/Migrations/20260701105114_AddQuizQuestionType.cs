using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FutureCourse.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddQuizQuestionType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "QuestionType",
                table: "QuizQuestions",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "QuestionType",
                table: "QuizQuestions");
        }
    }
}
