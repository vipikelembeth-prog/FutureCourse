using Dapper;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using System.Globalization;

namespace FutureCourse.Infrastructure.Repositories;

public class VectorSearchRepository(AppDbContext db) : IVectorSearchRepository
{
    public async Task<List<CourseMatch>> SearchSimilarAsync(float[] queryEmbedding, int topK = 3)
    {
        var literal = ToVectorLiteral(queryEmbedding);
        var conn = await GetOpenConnectionAsync();

        var results = await conn.QueryAsync<CourseMatch>($@"
            SELECT ""Name"", ""Description"", ""Category""::text AS Category, ""SalaryRange""
            FROM ""Courses""
            WHERE ""IsDeleted"" = false AND ""Embedding"" IS NOT NULL
            ORDER BY ""Embedding"" <=> '{literal}'::vector
            LIMIT {topK}");

        return results.ToList();
    }

    public async Task<List<CourseEmbedTarget>> GetCoursesWithoutEmbeddingsAsync()
    {
        var conn = await GetOpenConnectionAsync();

        var results = await conn.QueryAsync<CourseEmbedTarget>(@"
            SELECT ""Id"", ""Name"", ""Description"", ""Category""::text AS Category, ""Stream"", ""SalaryRange""
            FROM ""Courses""
            WHERE ""IsDeleted"" = false AND ""Embedding"" IS NULL");

        return results.ToList();
    }

    public async Task UpdateEmbeddingAsync(int courseId, float[] embedding)
    {
        var literal = ToVectorLiteral(embedding);
        var conn = await GetOpenConnectionAsync();

        await conn.ExecuteAsync($@"
            UPDATE ""Courses"" SET ""Embedding"" = '{literal}'::vector
            WHERE ""Id"" = @Id", new { Id = courseId });
    }

    private async Task<NpgsqlConnection> GetOpenConnectionAsync()
    {
        var conn = (NpgsqlConnection)db.Database.GetDbConnection();
        if (conn.State != System.Data.ConnectionState.Open)
        {
            await conn.OpenAsync();
        }

        return conn;
    }

    // Float arrays from Cohere are in [-1,1] range — safe to inline as SQL literal
    private static string ToVectorLiteral(float[] v) =>
        "[" + string.Join(",", v.Select(f => f.ToString("G", CultureInfo.InvariantCulture))) + "]";
}
