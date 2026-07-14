using FutureCourse.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FutureCourse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class MetricsController(MetricsService metricsService) : ControllerBase
{
    [HttpGet("summary")]
    public IActionResult GetSummary([FromQuery] int windowMinutes = 60) =>
        Ok(metricsService.GetSummary(windowMinutes));

    [HttpGet("endpoints")]
    public IActionResult GetEndpoints([FromQuery] int windowMinutes = 60) =>
        Ok(metricsService.GetEndpointStats(windowMinutes));

    [HttpGet("recent")]
    public IActionResult GetRecent([FromQuery] int count = 100) =>
        Ok(metricsService.GetRecentPoints(count));
}
