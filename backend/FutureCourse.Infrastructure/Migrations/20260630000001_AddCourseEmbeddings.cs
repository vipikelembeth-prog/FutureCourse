using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FutureCourse.Infrastructure.Migrations
{
    public partial class AddCourseEmbeddings : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("CREATE EXTENSION IF NOT EXISTS vector;");
            migrationBuilder.Sql(@"ALTER TABLE ""Courses"" ADD COLUMN IF NOT EXISTS ""Embedding"" vector(384);");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"ALTER TABLE ""Courses"" DROP COLUMN IF EXISTS ""Embedding"";");
        }
    }
}
