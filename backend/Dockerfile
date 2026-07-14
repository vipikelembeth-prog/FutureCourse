FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["FutureCourse.API/FutureCourse.API.csproj", "FutureCourse.API/"]
COPY ["FutureCourse.Application/FutureCourse.Application.csproj", "FutureCourse.Application/"]
COPY ["FutureCourse.Infrastructure/FutureCourse.Infrastructure.csproj", "FutureCourse.Infrastructure/"]
COPY ["FutureCourse.Core/FutureCourse.Core.csproj", "FutureCourse.Core/"]
RUN dotnet restore "FutureCourse.API/FutureCourse.API.csproj"
COPY . .
WORKDIR "/src/FutureCourse.API"
RUN dotnet build "FutureCourse.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "FutureCourse.API.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "FutureCourse.API.dll"]
