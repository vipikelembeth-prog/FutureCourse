using FutureCourse.Core.Entities;
using FutureCourse.Core.Enums;
using FutureCourse.Core.Interfaces;
using FutureCourse.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FutureCourse.Infrastructure.SeedData;

public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext db, IEmbeddingService embeddingService, IVectorSearchRepository vectorRepo, ILogger? logger = null)
    {
        if (!await db.Users.AnyAsync())
        {
            db.Users.Add(new User
            {
                FullName = "BEO Admin",
                Email = "admin@beo.in",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = UserRole.Admin,
                Status = UserStatus.Active
            });
            await db.SaveChangesAsync();
        }

        // Re-seed if Design category is missing (upgrades from 20-question set to 25-question set)
        if (!await db.QuizQuestions.AnyAsync(q => q.Category == "Design"))
        {
            var old = db.QuizQuestions.ToList();
            if (old.Count > 0) { db.QuizQuestions.RemoveRange(old); await db.SaveChangesAsync(); }

            var questions = new List<QuizQuestion>
            {
                // ── Science-PCM ── Physics, Chemistry, Maths, Engineering, Technology
                new() { QuestionText = "In SSLC, which subject did you find yourself exploring beyond the syllabus?", Category = "Science-PCM", OrderNumber = 1, Level = "After12th", AnswerOptions = [
                    O("Maths or Physics — I solved extra problems and explored concepts", 3),
                    O("Chemistry — I liked understanding how reactions work", 2),
                    O("Social Science or English — I read more than required", 1),
                    O("No subject pulled me beyond what was needed to pass", 0) ] },
                new() { QuestionText = "You watch a video about how a self-driving car works. You:", Category = "Science-PCM", OrderNumber = 2, Level = "After12th", AnswerOptions = [
                    O("Watch the whole thing and search for more technical videos after", 3),
                    O("Watch part of it — find it interesting but don't go deeper", 2),
                    O("Skip to the interesting visuals but don't follow the technical parts", 1),
                    O("Switch to something else — technology topics don't hold my attention", 0) ] },
                new() { QuestionText = "Your school gives you ₹500 and free time to build anything for a science exhibition. You:", Category = "Science-PCM", OrderNumber = 3, Level = "After12th", AnswerOptions = [
                    O("Build a working circuit, mechanical model or a simple coding project", 3),
                    O("Set up a Chemistry experiment with a clear result to show", 2),
                    O("Make a creative poster about an environmental or social topic", 1),
                    O("Write an essay or present a historical discovery", 0) ] },
                new() { QuestionText = "An app on your phone crashes every time you open it. You:", Category = "Science-PCM", OrderNumber = 4, Level = "After12th", AnswerOptions = [
                    O("Try to understand what might be causing the bug — maybe search for a fix", 3),
                    O("Report it and wait for the developer to release an update", 2),
                    O("Get frustrated and delete it", 1),
                    O("Ask a tech-savvy friend to sort it out for you", 0) ] },
                new() { QuestionText = "If you had to prepare for one national entrance exam, which would feel most natural given your strengths?", Category = "Science-PCM", OrderNumber = 5, Level = "After12th", AnswerOptions = [
                    O("JEE — Maths, Physics and Chemistry problem-solving", 3),
                    O("NEET — Biology, Physics and Chemistry", 2),
                    O("CUET for Economics or Commerce streams", 1),
                    O("CLAT for Law or NID/NIFT for Design", 0) ] },

                // ── Science-PCB ── Biology, Medicine, Healthcare, Life Sciences
                new() { QuestionText = "When you study how the human digestive system or heart works, you feel:", Category = "Science-PCB", OrderNumber = 6, Level = "After12th", AnswerOptions = [
                    O("Genuinely fascinated — I want to understand every detail", 3),
                    O("Interested, though there is a lot to memorise", 2),
                    O("It is just another chapter I need to pass", 1),
                    O("Confused and not interested at all", 0) ] },
                new() { QuestionText = "A classmate cuts their hand badly during a school activity. You:", Category = "Science-PCB", OrderNumber = 7, Level = "After12th", AnswerOptions = [
                    O("Stay calm, check the wound and help them immediately", 3),
                    O("Call a teacher but stay close to support your classmate", 2),
                    O("Feel worried and step back while others handle it", 1),
                    O("Cannot handle seeing injuries — I have to look away", 0) ] },
                new() { QuestionText = "In SSLC Science, which chapter did you enjoy the most?", Category = "Science-PCB", OrderNumber = 8, Level = "After12th", AnswerOptions = [
                    O("Life Processes — cells, digestion, reproduction, genetics", 3),
                    O("Chemical Reactions, Acids, Bases and Carbon compounds", 2),
                    O("Electricity, Magnetism, Light or Motion", 1),
                    O("I didn't enjoy any Science chapter particularly", 0) ] },
                new() { QuestionText = "You read that scientists developed a new vaccine. Your first thought is:", Category = "Science-PCB", OrderNumber = 9, Level = "After12th", AnswerOptions = [
                    O("How did they develop it? I want to understand the biology and the research process", 3),
                    O("Great news for public health — I'm glad science progressed", 2),
                    O("I wonder about the business side — cost, distribution, profits", 1),
                    O("I just hope it works and becomes available quickly", 0) ] },
                new() { QuestionText = "If you could shadow a professional for one week, who would you choose?", Category = "Science-PCB", OrderNumber = 10, Level = "After12th", AnswerOptions = [
                    O("A doctor in a hospital — surgeries, diagnosis, patient care", 3),
                    O("A researcher in a biotechnology or pharmaceutical lab", 2),
                    O("A nutritionist, physiotherapist or sports medicine specialist", 1),
                    O("A software engineer, lawyer, designer or entrepreneur", 0) ] },

                // ── Commerce ── Business, Finance, Economics, Entrepreneurship
                new() { QuestionText = "You have ₹500 in pocket money this month. What do you do with it?", Category = "Commerce", OrderNumber = 11, Level = "After12th", AnswerOptions = [
                    O("Plan carefully — save some, maybe invest in something small to grow it", 3),
                    O("Save most of it carefully for a specific future need", 2),
                    O("Spend it on things I enjoy without much planning", 1),
                    O("Hand it to my parents — I don't think about managing money", 0) ] },
                new() { QuestionText = "Your friend wants to sell handmade items online. You:", Category = "Commerce", OrderNumber = 12, Level = "After12th", AnswerOptions = [
                    O("Immediately help plan pricing, marketing and profit margins", 3),
                    O("Support them enthusiastically and suggest a few ideas", 2),
                    O("Encourage them but stay away from the business details", 1),
                    O("Have no interest in business topics at all", 0) ] },
                new() { QuestionText = "Your school canteen runs out of popular items every single day. You notice this and think:", Category = "Commerce", OrderNumber = 13, Level = "After12th", AnswerOptions = [
                    O("The canteen is missing a business opportunity — I'd fix the supply and pricing", 3),
                    O("Someone should tell the canteen owner about the demand", 2),
                    O("I'll just bring food from home to avoid the problem", 1),
                    O("I don't really think about why it happens", 0) ] },
                new() { QuestionText = "In SSLC Social Science, which topic made you think the most?", Category = "Commerce", OrderNumber = 14, Level = "After12th", AnswerOptions = [
                    O("Economics — how markets, money, inflation and trade work in India", 3),
                    O("Civics — government structure, policies and how laws are made", 2),
                    O("History — past events, independence movement and civilisations", 1),
                    O("Geography — maps, natural resources and the environment", 0) ] },
                new() { QuestionText = "You watch a news story about a startup that grew from zero to ₹100 crore in 3 years. You feel:", Category = "Commerce", OrderNumber = 15, Level = "After12th", AnswerOptions = [
                    O("Inspired and excited — I want to build something like that someday", 3),
                    O("Impressed and curious about the strategy behind their growth", 2),
                    O("Interested but I'd personally prefer a stable salaried career", 1),
                    O("It doesn't appeal to me much", 0) ] },

                // ── Humanities ── Law, Journalism, Psychology, Social Work, Teaching, Civil Services
                new() { QuestionText = "When you see a social issue in the news — poverty, injustice, pollution — you:", Category = "Humanities", OrderNumber = 16, Level = "After12th", AnswerOptions = [
                    O("Feel strongly — want to understand it deeply and think about solutions", 3),
                    O("Read about it with interest if it's a topic I care about", 2),
                    O("Glance through quickly without much thought", 1),
                    O("Rarely follow news or social topics", 0) ] },
                new() { QuestionText = "A classmate is being treated unfairly by a teacher. You:", Category = "Humanities", OrderNumber = 17, Level = "After12th", AnswerOptions = [
                    O("Speak up or help them make their case — even if it's uncomfortable", 3),
                    O("Support them privately and help them decide what to do", 2),
                    O("Feel bad but stay out of it to avoid conflict", 1),
                    O("Don't involve yourself in other people's problems", 0) ] },
                new() { QuestionText = "In your SSLC exams, which type of question did you enjoy answering most?", Category = "Humanities", OrderNumber = 18, Level = "After12th", AnswerOptions = [
                    O("Long essay questions — I love writing in detail and expressing ideas", 3),
                    O("Short-answer questions — clear, structured and to the point", 2),
                    O("Map work or diagram-based questions", 1),
                    O("Numerical or formula-based problems", 0) ] },
                new() { QuestionText = "Which of these books would you pick up in your free time?", Category = "Humanities", OrderNumber = 19, Level = "After12th", AnswerOptions = [
                    O("A book about justice, courtroom stories or how Indian laws work", 3),
                    O("A novel, autobiography or a collection of poetry", 2),
                    O("A political history or Indian independence story", 1),
                    O("A science discovery, tech innovation or business story", 0) ] },
                new() { QuestionText = "You feel most satisfied when you help someone by:", Category = "Humanities", OrderNumber = 20, Level = "After12th", AnswerOptions = [
                    O("Explaining their rights, advocating for them or resolving a conflict", 3),
                    O("Listening, understanding their feelings and giving them advice", 2),
                    O("Teaching them a concept, skill or subject step by step", 1),
                    O("Building or creating something useful and practical for them", 0) ] },

                // ── Design ── Fine Arts, Animation, Architecture, Fashion, UX, Graphic Design
                new() { QuestionText = "When you walk into a beautifully designed room or see a stunning poster, you:", Category = "Design", OrderNumber = 21, Level = "After12th", AnswerOptions = [
                    O("Notice every detail — colours, layout, proportions — and feel genuinely excited", 3),
                    O("Find it attractive and wonder how it was created", 2),
                    O("Appreciate it briefly and move on", 1),
                    O("Don't pay much attention to how things look", 0) ] },
                new() { QuestionText = "In school, how was your relationship with drawing, sketching or art class?", Category = "Design", OrderNumber = 22, Level = "After12th", AnswerOptions = [
                    O("I loved it — I often spent extra time to make my work better", 3),
                    O("I enjoyed it and was reasonably good at it", 2),
                    O("I did it because it was required, nothing more", 1),
                    O("I found it frustrating and actively avoided creative tasks", 0) ] },
                new() { QuestionText = "Given free materials and two hours, what would you most enjoy making?", Category = "Design", OrderNumber = 23, Level = "After12th", AnswerOptions = [
                    O("A sketch, painting, animation storyboard or a design on screen", 3),
                    O("A 3D model, sculpture or architectural mock-up", 2),
                    O("A well-written story, poem or script", 1),
                    O("A science experiment or a business plan", 0) ] },
                new() { QuestionText = "Which of these career paths sounds most exciting to you?", Category = "Design", OrderNumber = 24, Level = "After12th", AnswerOptions = [
                    O("Graphic Designer, UI/UX Designer, Animator or Game Artist", 3),
                    O("Architect, Interior Designer or Product Designer", 2),
                    O("Fashion Designer, Textile Artist or Jewellery Designer", 1),
                    O("Doctor, Software Engineer, Lawyer or Chartered Accountant", 0) ] },
                new() { QuestionText = "When you use an app or website, you:", Category = "Design", OrderNumber = 25, Level = "After12th", AnswerOptions = [
                    O("Notice immediately if the design is confusing or beautiful — and think about how to improve it", 3),
                    O("Appreciate when it looks clean and is easy to navigate", 2),
                    O("Just use it without thinking much about how it looks", 1),
                    O("Only care if it works — design doesn't matter to me at all", 0) ] },
            };
            db.QuizQuestions.AddRange(questions);
            await db.SaveChangesAsync();
        }

        // Add Aptitude + Constraint questions if this DB predates them (additive — never touches Interest questions)
        if (!await db.QuizQuestions.AnyAsync(q => q.QuestionType == "Aptitude"))
        {
            var aptitudeAndConstraintQuestions = new List<QuizQuestion>
            {
                // ── Aptitude (right/wrong, no partial credit) ──
                new() { QuestionText = "If all Fruits are Foods, and all Foods are Nutritious, which statement must be true?", Category = "Aptitude", QuestionType = "Aptitude", OrderNumber = 26, Level = "After12th", AnswerOptions = [
                    O("All Fruits are Nutritious", 1),
                    O("All Nutritious things are Fruits", 0),
                    O("No Fruits are Nutritious", 0),
                    O("Cannot be determined", 0) ] },
                new() { QuestionText = "A shop sells pens at ₹12 each with a 'buy 2 get 1 free' offer. How much do 6 pens cost?", Category = "Aptitude", QuestionType = "Aptitude", OrderNumber = 27, Level = "After12th", AnswerOptions = [
                    O("₹72", 0),
                    O("₹48", 1),
                    O("₹60", 0),
                    O("₹36", 0) ] },
                new() { QuestionText = "Find the next number in the series: 2, 6, 12, 20, 30, ?", Category = "Aptitude", QuestionType = "Aptitude", OrderNumber = 28, Level = "After12th", AnswerOptions = [
                    O("36", 0),
                    O("40", 0),
                    O("42", 1),
                    O("48", 0) ] },
                new() { QuestionText = "Ravi is taller than Sam. Sam is taller than Priya. Who is the shortest?", Category = "Aptitude", QuestionType = "Aptitude", OrderNumber = 29, Level = "After12th", AnswerOptions = [
                    O("Ravi", 0),
                    O("Sam", 0),
                    O("Priya", 1),
                    O("Cannot be determined", 0) ] },
                new() { QuestionText = "A train travels 60 km in 45 minutes. At the same speed, how long will it take to travel 100 km?", Category = "Aptitude", QuestionType = "Aptitude", OrderNumber = 30, Level = "After12th", AnswerOptions = [
                    O("60 minutes", 0),
                    O("75 minutes", 1),
                    O("90 minutes", 0),
                    O("100 minutes", 0) ] },
                new() { QuestionText = "Which word does NOT belong with the others?", Category = "Aptitude", QuestionType = "Aptitude", OrderNumber = 31, Level = "After12th", AnswerOptions = [
                    O("Triangle", 0),
                    O("Square", 0),
                    O("Circle", 1),
                    O("Pentagon", 0) ] },

                // ── Constraints (not scored for stream match — used for display-only guidance notes) ──
                new() { QuestionText = "How would you describe your family's budget for higher education?", Category = "Budget", QuestionType = "Constraint", OrderNumber = 32, Level = "After12th", AnswerOptions = [
                    O("No major constraints", 0),
                    O("Moderate — need affordable or government-college options", 0),
                    O("Tight — scholarships or low-cost options are essential", 0) ] },
                new() { QuestionText = "Are you willing to move to a different city or state for your studies?", Category = "Relocation", QuestionType = "Constraint", OrderNumber = 33, Level = "After12th", AnswerOptions = [
                    O("Yes, anywhere in India", 0),
                    O("Only nearby cities", 0),
                    O("No, I'd prefer to stay in my hometown", 0) ] },
                new() { QuestionText = "Does your family have a strong preference for a specific career path?", Category = "FamilyExpectation", QuestionType = "Constraint", OrderNumber = 34, Level = "After12th", AnswerOptions = [
                    O("No, they support whatever I choose", 0),
                    O("Some preference, but I can influence the decision", 0),
                    O("Yes, there is strong pressure toward a specific path", 0) ] },
                new() { QuestionText = "How do you feel about longer courses (5+ years, e.g. Medicine, Architecture)?", Category = "Timeline", QuestionType = "Constraint", OrderNumber = 35, Level = "After12th", AnswerOptions = [
                    O("Completely fine with a longer course if it's the right fit", 0),
                    O("Would prefer a shorter course (3-4 years) if possible", 0),
                    O("I'd like to start earning as soon as possible", 0) ] },
                new() { QuestionText = "Have you spoken to or shadowed someone actually working in your top interest area?", Category = "Exposure", QuestionType = "Constraint", OrderNumber = 36, Level = "After12th", AnswerOptions = [
                    O("Yes, I understand the real day-to-day work", 0),
                    O("A little, mostly from media or social platforms", 0),
                    O("No, my interest is mostly based on assumption", 0) ] },
            };
            db.QuizQuestions.AddRange(aptitudeAndConstraintQuestions);
            await db.SaveChangesAsync();
        }

        await SeedCoursesAsync(db);
        try { await FixCourseStreamsAsync(db); } catch { /* non-critical */ }
        await SeedEmbeddingsAsync(vectorRepo, embeddingService, logger);
    }

    private static async Task SeedEmbeddingsAsync(IVectorSearchRepository vectorRepo, IEmbeddingService embeddingService, ILogger? logger)
    {
        try
        {
            var targets = await vectorRepo.GetCoursesWithoutEmbeddingsAsync();
            if (targets.Count == 0) return;

            logger?.LogInformation("[Seeder] Generating embeddings for {Count} courses via Cohere...", targets.Count);

            var texts = targets
                .Select(c => $"{c.Name}. {c.Description} Category: {c.Category}. Stream: {c.Stream}. Salary: {c.SalaryRange}.")
                .ToArray();

            var embeddings = await embeddingService.EmbedBatchAsync(texts, "search_document");

            for (int i = 0; i < targets.Count; i++)
                await vectorRepo.UpdateEmbeddingAsync(targets[i].Id, embeddings[i]);

            logger?.LogInformation("[Seeder] Embeddings saved for {Count} courses.", targets.Count);
        }
        catch (Exception ex)
        {
            logger?.LogWarning(ex, "[Seeder] Embedding generation failed (non-fatal). RAG will be inactive until resolved.");
        }
    }

    private static async Task SeedCoursesAsync(AppDbContext db)
    {
        var allCourses = new List<(string Name, Course Data)>
        {
            // ── Engineering ──────────────────────────────────────────────
            ("Computer Science Engineering", new Course
            {
                Name = "Computer Science Engineering",
                Description = "Study of computing, algorithms, data structures, and software development. Covers AI, cloud, and systems programming.",
                Category = CourseCategory.Engineering, Stream = "Science-PCM", SalaryRange = "₹6L - ₹40L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIT Bombay",          Location = "Mumbai",      Ranking = 1 },
                    new() { Name = "IIT Delhi",            Location = "New Delhi",   Ranking = 2 },
                    new() { Name = "BITS Pilani",          Location = "Pilani",      Ranking = 3 },
                    new() { Name = "NIT Trichy",           Location = "Trichy",      Ranking = 5 },
                    new() { Name = "VIT Vellore",          Location = "Vellore",     Ranking = 8 },
                    new() { Name = "SRM Institute",        Location = "Chennai",     Ranking = 12 },
                ]
            }),
            ("Electronics & Communication Engineering", new Course
            {
                Name = "Electronics & Communication Engineering",
                Description = "Covers analog/digital electronics, VLSI, signal processing, embedded systems, and wireless communication.",
                Category = CourseCategory.Engineering, Stream = "Science-PCM", SalaryRange = "₹5L - ₹30L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIT Madras",           Location = "Chennai",     Ranking = 1 },
                    new() { Name = "IIT Kharagpur",        Location = "Kharagpur",   Ranking = 2 },
                    new() { Name = "NIT Warangal",         Location = "Warangal",    Ranking = 4 },
                    new() { Name = "BITS Goa",             Location = "Goa",         Ranking = 6 },
                    new() { Name = "Thapar University",    Location = "Patiala",     Ranking = 10 },
                    new() { Name = "Manipal University",   Location = "Manipal",     Ranking = 14 },
                ]
            }),
            ("Mechanical Engineering", new Course
            {
                Name = "Mechanical Engineering",
                Description = "Study of design, manufacturing, thermodynamics, and mechanics. Opens doors to automotive, aerospace, and robotics industries.",
                Category = CourseCategory.Engineering, Stream = "Science-PCM", SalaryRange = "₹4L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIT Kanpur",           Location = "Kanpur",      Ranking = 1 },
                    new() { Name = "IIT Roorkee",          Location = "Roorkee",     Ranking = 2 },
                    new() { Name = "NIT Surathkal",        Location = "Surathkal",   Ranking = 5 },
                    new() { Name = "Jadavpur University",  Location = "Kolkata",     Ranking = 7 },
                    new() { Name = "PSG Tech",             Location = "Coimbatore",  Ranking = 15 },
                ]
            }),
            ("Civil Engineering", new Course
            {
                Name = "Civil Engineering",
                Description = "Design and construction of infrastructure — roads, bridges, dams, and smart cities. Combines structural, geotechnical, and environmental engineering.",
                Category = CourseCategory.Engineering, Stream = "Science-PCM", SalaryRange = "₹4L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIT Delhi",            Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "IIT Bombay",           Location = "Mumbai",      Ranking = 2 },
                    new() { Name = "NIT Calicut",          Location = "Calicut",     Ranking = 6 },
                    new() { Name = "Anna University",      Location = "Chennai",     Ranking = 9 },
                    new() { Name = "CEPT University",      Location = "Ahmedabad",   Ranking = 11 },
                ]
            }),
            ("Data Science & Artificial Intelligence", new Course
            {
                Name = "Data Science & Artificial Intelligence",
                Description = "Focuses on machine learning, deep learning, statistics, big data, and building intelligent systems.",
                Category = CourseCategory.Engineering, Stream = "Science-PCM", SalaryRange = "₹8L - ₹50L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIT Hyderabad",        Location = "Hyderabad",   Ranking = 1 },
                    new() { Name = "IISc Bangalore",       Location = "Bangalore",   Ranking = 2 },
                    new() { Name = "IIIT Hyderabad",       Location = "Hyderabad",   Ranking = 3 },
                    new() { Name = "Amity University",     Location = "Noida",       Ranking = 18 },
                    new() { Name = "Christ University",    Location = "Bangalore",   Ranking = 22 },
                ]
            }),

            // ── Medicine ─────────────────────────────────────────────────
            ("Medicine (MBBS)", new Course
            {
                Name = "Medicine (MBBS)",
                Description = "Study of human health, diseases, diagnostics, and medical treatment. Includes clinical rotations across specialties.",
                Category = CourseCategory.Medicine, Stream = "Science-PCB", SalaryRange = "₹8L - ₹50L per year",
                CollegeSuggestions =
                [
                    new() { Name = "AIIMS Delhi",          Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "CMC Vellore",          Location = "Vellore",     Ranking = 2 },
                    new() { Name = "JIPMER",               Location = "Puducherry",  Ranking = 3 },
                    new() { Name = "AIIMS Jodhpur",        Location = "Jodhpur",     Ranking = 4 },
                    new() { Name = "Maulana Azad Medical", Location = "New Delhi",   Ranking = 5 },
                    new() { Name = "Grant Medical College",Location = "Mumbai",      Ranking = 8 },
                ]
            }),
            ("BDS (Dental Surgery)", new Course
            {
                Name = "BDS (Dental Surgery)",
                Description = "Study of oral health, dental procedures, maxillofacial surgery, and orthodontics.",
                Category = CourseCategory.Medicine, Stream = "Science-PCB", SalaryRange = "₹4L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "Maulana Azad Dental", Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "Manipal College of Dental", Location = "Manipal", Ranking = 2 },
                    new() { Name = "SRM Dental College",  Location = "Chennai",     Ranking = 3 },
                    new() { Name = "KLE Dental College",  Location = "Belgaum",     Ranking = 4 },
                    new() { Name = "Saveetha Dental",     Location = "Chennai",     Ranking = 5 },
                ]
            }),
            ("Pharmacy (B.Pharm)", new Course
            {
                Name = "Pharmacy (B.Pharm)",
                Description = "Study of drug design, pharmacology, pharmaceutical chemistry, and clinical pharmacy practice.",
                Category = CourseCategory.Medicine, Stream = "Science-PCB", SalaryRange = "₹3L - ₹18L per year",
                CollegeSuggestions =
                [
                    new() { Name = "Jamia Hamdard",        Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "BITS Pilani Pharmacy", Location = "Pilani",      Ranking = 2 },
                    new() { Name = "Manipal College of Pharmaceutical", Location = "Manipal", Ranking = 3 },
                    new() { Name = "JSS College of Pharmacy", Location = "Mysuru",   Ranking = 4 },
                    new() { Name = "PSG College of Pharmacy", Location = "Coimbatore", Ranking = 6 },
                ]
            }),
            ("Nursing (B.Sc)", new Course
            {
                Name = "Nursing (B.Sc)",
                Description = "Patient care, clinical nursing, community health, midwifery, and hospital management.",
                Category = CourseCategory.Medicine, Stream = "Science-PCB", SalaryRange = "₹3L - ₹15L per year",
                CollegeSuggestions =
                [
                    new() { Name = "AIIMS Nursing College",Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "CMC Vellore Nursing",  Location = "Vellore",     Ranking = 2 },
                    new() { Name = "Manipal College of Nursing", Location = "Manipal", Ranking = 3 },
                    new() { Name = "Father Muller College",Location = "Mangalore",   Ranking = 4 },
                    new() { Name = "St. John's Nursing",   Location = "Bangalore",   Ranking = 5 },
                ]
            }),
            ("Physiotherapy (BPT)", new Course
            {
                Name = "Physiotherapy (BPT)",
                Description = "Rehabilitation medicine, musculoskeletal therapy, sports physiotherapy, and neurological rehabilitation.",
                Category = CourseCategory.Medicine, Stream = "Science-PCB", SalaryRange = "₹3L - ₹15L per year",
                CollegeSuggestions =
                [
                    new() { Name = "AIIMS Physiotherapy", Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "Christian Medical College BPT", Location = "Vellore", Ranking = 2 },
                    new() { Name = "SRM College of Physiotherapy", Location = "Chennai", Ranking = 3 },
                    new() { Name = "Kasturba Medical",     Location = "Manipal",     Ranking = 4 },
                    new() { Name = "DY Patil College of Physiotherapy", Location = "Pune", Ranking = 5 },
                ]
            }),

            // ── Science ──────────────────────────────────────────────────
            ("B.Sc Physics", new Course
            {
                Name = "B.Sc Physics",
                Description = "Study of classical mechanics, electrodynamics, quantum physics, and astrophysics. Gateway to research, academia, and space science.",
                Category = CourseCategory.Science, Stream = "Science-PCM", SalaryRange = "₹3L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IISc Bangalore",       Location = "Bangalore",   Ranking = 1 },
                    new() { Name = "St. Stephen's College",Location = "New Delhi",   Ranking = 2 },
                    new() { Name = "Presidency College",   Location = "Chennai",     Ranking = 3 },
                    new() { Name = "Miranda House",        Location = "New Delhi",   Ranking = 4 },
                    new() { Name = "Loyola College",       Location = "Chennai",     Ranking = 5 },
                    new() { Name = "Fergusson College",    Location = "Pune",        Ranking = 6 },
                ]
            }),
            ("B.Sc Chemistry", new Course
            {
                Name = "B.Sc Chemistry",
                Description = "Organic, inorganic, and physical chemistry. Leads to careers in pharmaceuticals, materials science, and chemical research.",
                Category = CourseCategory.Science, Stream = "Science-PCM", SalaryRange = "₹3L - ₹18L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IISc Bangalore",       Location = "Bangalore",   Ranking = 1 },
                    new() { Name = "Hansraj College",      Location = "New Delhi",   Ranking = 2 },
                    new() { Name = "Presidency University",Location = "Kolkata",     Ranking = 3 },
                    new() { Name = "St. Xavier's College", Location = "Mumbai",      Ranking = 4 },
                    new() { Name = "Madras Christian College", Location = "Chennai", Ranking = 5 },
                ]
            }),
            ("B.Sc Mathematics", new Course
            {
                Name = "B.Sc Mathematics",
                Description = "Pure and applied mathematics — number theory, calculus, statistics, and operations research. Strong base for actuarial science and data analytics.",
                Category = CourseCategory.Science, Stream = "Science-PCM", SalaryRange = "₹3L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "Chennai Mathematical Institute", Location = "Chennai", Ranking = 1 },
                    new() { Name = "Hindu College",        Location = "New Delhi",   Ranking = 2 },
                    new() { Name = "St. Xavier's College Mumbai", Location = "Mumbai", Ranking = 3 },
                    new() { Name = "Ramjas College",       Location = "New Delhi",   Ranking = 4 },
                    new() { Name = "Loyola College",       Location = "Chennai",     Ranking = 5 },
                ]
            }),
            ("B.Sc Biotechnology", new Course
            {
                Name = "B.Sc Biotechnology",
                Description = "Genetic engineering, microbiology, cell biology, and bioinformatics. Foundation for biomedical research and biotech industry.",
                Category = CourseCategory.Science, Stream = "Science-PCB", SalaryRange = "₹3L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IISc Bangalore",       Location = "Bangalore",   Ranking = 1 },
                    new() { Name = "Amity University",     Location = "Noida",       Ranking = 2 },
                    new() { Name = "VIT Vellore",          Location = "Vellore",     Ranking = 3 },
                    new() { Name = "Banasthali Vidyapith", Location = "Jaipur",      Ranking = 5 },
                    new() { Name = "SRM Institute of Science", Location = "Chennai", Ranking = 6 },
                ]
            }),

            // ── Law ───────────────────────────────────────────────────────
            ("BA LLB (Integrated Law)", new Course
            {
                Name = "BA LLB (Integrated Law)",
                Description = "Five-year integrated program combining arts and law. Covers constitutional, civil, criminal, and international law.",
                Category = CourseCategory.Law, Stream = "Arts", SalaryRange = "₹4L - ₹30L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NLU Delhi (NLU-D)",    Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "NALSAR University",    Location = "Hyderabad",   Ranking = 2 },
                    new() { Name = "NLU Bangalore (NLSIU)",Location = "Bangalore",   Ranking = 3 },
                    new() { Name = "Symbiosis Law School", Location = "Pune",        Ranking = 5 },
                    new() { Name = "Amity Law School",     Location = "Noida",       Ranking = 8 },
                    new() { Name = "Christ University Law",Location = "Bangalore",   Ranking = 10 },
                ]
            }),
            ("Corporate Law (LLM)", new Course
            {
                Name = "Corporate Law (LLM)",
                Description = "Specialised law program covering mergers & acquisitions, company law, securities regulation, and intellectual property.",
                Category = CourseCategory.Law, Stream = "Commerce", SalaryRange = "₹8L - ₹40L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NLU Delhi (LLM)",      Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "ILS Law College",      Location = "Pune",        Ranking = 2 },
                    new() { Name = "NLSIU Bangalore",      Location = "Bangalore",   Ranking = 3 },
                    new() { Name = "Jindal Global Law School", Location = "Sonipat", Ranking = 4 },
                    new() { Name = "Faculty of Law, DU",   Location = "New Delhi",   Ranking = 5 },
                ]
            }),
            ("Criminal Law & Forensic Science", new Course
            {
                Name = "Criminal Law & Forensic Science",
                Description = "Study of criminal justice, evidence law, forensic investigation, and cyber crime. Prepares for public prosecution and judicial services.",
                Category = CourseCategory.Law, Stream = "Science", SalaryRange = "₹4L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NALSAR University",    Location = "Hyderabad",   Ranking = 1 },
                    new() { Name = "Symbiosis Law School", Location = "Pune",        Ranking = 2 },
                    new() { Name = "NLU Jodhpur",          Location = "Jodhpur",     Ranking = 3 },
                    new() { Name = "RGNUL Punjab",         Location = "Patiala",     Ranking = 4 },
                    new() { Name = "Amity Law School",     Location = "Noida",       Ranking = 5 },
                ]
            }),

            // ── Arts ─────────────────────────────────────────────────────
            ("Journalism & Mass Communication", new Course
            {
                Name = "Journalism & Mass Communication",
                Description = "Study of media, digital journalism, broadcast reporting, and public communication.",
                Category = CourseCategory.Arts, Stream = "Arts", SalaryRange = "₹3L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIMC Delhi",           Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "Symbiosis Institute of Media", Location = "Pune", Ranking = 2 },
                    new() { Name = "AJK MCRC, Jamia",     Location = "New Delhi",   Ranking = 3 },
                    new() { Name = "Manipal Institute of Communication", Location = "Manipal", Ranking = 4 },
                    new() { Name = "Xavier Institute of Communications", Location = "Mumbai", Ranking = 5 },
                    new() { Name = "SIMC Pune",            Location = "Pune",        Ranking = 6 },
                ]
            }),
            ("BA English Literature", new Course
            {
                Name = "BA English Literature",
                Description = "Study of world literature, literary theory, creative writing, and linguistics. Ideal for careers in writing, publishing, and education.",
                Category = CourseCategory.Arts, Stream = "Arts", SalaryRange = "₹3L - ₹15L per year",
                CollegeSuggestions =
                [
                    new() { Name = "St. Stephen's College",Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "Lady Shri Ram College",Location = "New Delhi",   Ranking = 2 },
                    new() { Name = "Loyola College",       Location = "Chennai",     Ranking = 3 },
                    new() { Name = "Christ University",    Location = "Bangalore",   Ranking = 4 },
                    new() { Name = "Fergusson College",    Location = "Pune",        Ranking = 5 },
                    new() { Name = "Miranda House",        Location = "New Delhi",   Ranking = 6 },
                ]
            }),
            ("BA Psychology", new Course
            {
                Name = "BA Psychology",
                Description = "Human behaviour, cognition, mental health, and counselling. Leads to clinical psychology, HR, and behavioural research careers.",
                Category = CourseCategory.Arts, Stream = "Arts", SalaryRange = "₹3L - ₹18L per year",
                CollegeSuggestions =
                [
                    new() { Name = "Lady Shri Ram College",Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "Fergusson College",    Location = "Pune",        Ranking = 2 },
                    new() { Name = "Christ University",    Location = "Bangalore",   Ranking = 3 },
                    new() { Name = "Amity University",     Location = "Noida",       Ranking = 4 },
                    new() { Name = "FLAME University",     Location = "Pune",        Ranking = 5 },
                ]
            }),
            ("Film & Television Production", new Course
            {
                Name = "Film & Television Production",
                Description = "Screenwriting, direction, cinematography, editing, and post-production. Covers both narrative and documentary filmmaking.",
                Category = CourseCategory.Arts, Stream = "Arts", SalaryRange = "₹3L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "FTII Pune",            Location = "Pune",        Ranking = 1 },
                    new() { Name = "SRFTI Kolkata",        Location = "Kolkata",     Ranking = 2 },
                    new() { Name = "Whistling Woods International", Location = "Mumbai", Ranking = 3 },
                    new() { Name = "Symbiosis Film Institute", Location = "Pune",    Ranking = 4 },
                    new() { Name = "Asian Academy of Film & TV", Location = "Noida", Ranking = 5 },
                ]
            }),

            // ── Commerce ─────────────────────────────────────────────────
            ("Commerce & MBA", new Course
            {
                Name = "Commerce & MBA",
                Description = "Study of business management, finance, marketing, and economics. MBA prepares for senior leadership across industries.",
                Category = CourseCategory.Commerce, Stream = "Commerce", SalaryRange = "₹5L - ₹50L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIM Ahmedabad",        Location = "Ahmedabad",   Ranking = 1 },
                    new() { Name = "IIM Bangalore",        Location = "Bangalore",   Ranking = 2 },
                    new() { Name = "IIM Calcutta",         Location = "Kolkata",     Ranking = 3 },
                    new() { Name = "FMS Delhi",            Location = "New Delhi",   Ranking = 4 },
                    new() { Name = "XLRI Jamshedpur",      Location = "Jamshedpur",  Ranking = 5 },
                    new() { Name = "MDI Gurgaon",          Location = "Gurgaon",     Ranking = 7 },
                ]
            }),
            ("Chartered Accountancy (CA)", new Course
            {
                Name = "Chartered Accountancy (CA)",
                Description = "Professional qualification in accounting, auditing, taxation, and financial reporting. One of India's most prestigious commerce qualifications.",
                Category = CourseCategory.Commerce, Stream = "Commerce", SalaryRange = "₹6L - ₹40L per year",
                CollegeSuggestions =
                [
                    new() { Name = "ICAI (All India)",     Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "Shri Ram College of Commerce", Location = "New Delhi", Ranking = 2 },
                    new() { Name = "Narsee Monjee College",Location = "Mumbai",      Ranking = 3 },
                    new() { Name = "Loyola College Commerce", Location = "Chennai",  Ranking = 4 },
                    new() { Name = "St. Xavier's College", Location = "Kolkata",     Ranking = 5 },
                ]
            }),
            ("Banking & Finance (BBA)", new Course
            {
                Name = "Banking & Finance (BBA)",
                Description = "Covers retail banking, investment banking, financial markets, risk management, and fintech. Direct entry to banking sector careers.",
                Category = CourseCategory.Commerce, Stream = "Commerce", SalaryRange = "₹4L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NMIMS Mumbai",         Location = "Mumbai",      Ranking = 1 },
                    new() { Name = "Symbiosis BBA Finance",Location = "Pune",        Ranking = 2 },
                    new() { Name = "Christ University BBA",Location = "Bangalore",   Ranking = 3 },
                    new() { Name = "Amity School of Business", Location = "Noida",   Ranking = 4 },
                    new() { Name = "IPU Delhi",            Location = "New Delhi",   Ranking = 5 },
                ]
            }),
            ("Economics (BA / BSc)", new Course
            {
                Name = "Economics (BA / BSc)",
                Description = "Microeconomics, macroeconomics, econometrics, public policy, and development economics. Opens doors to civil services, research, and consultancy.",
                Category = CourseCategory.Commerce, Stream = "Commerce", SalaryRange = "₹4L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "Delhi School of Economics", Location = "New Delhi", Ranking = 1 },
                    new() { Name = "Shri Ram College of Commerce", Location = "New Delhi", Ranking = 2 },
                    new() { Name = "Presidency University", Location = "Kolkata",    Ranking = 3 },
                    new() { Name = "Madras School of Economics", Location = "Chennai", Ranking = 4 },
                    new() { Name = "Gokhale Institute",    Location = "Pune",        Ranking = 5 },
                ]
            }),

            // ── Design ───────────────────────────────────────────────────
            ("Fine Arts & Design", new Course
            {
                Name = "Fine Arts & Design",
                Description = "Creative courses in visual arts, graphic design, and animation. Develops strong aesthetic sensibility and design thinking.",
                Category = CourseCategory.Design, Stream = "Arts", SalaryRange = "₹4L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NID Ahmedabad",        Location = "Ahmedabad",   Ranking = 1 },
                    new() { Name = "Sir JJ School of Art", Location = "Mumbai",      Ranking = 2 },
                    new() { Name = "Srishti Manipal",      Location = "Bangalore",   Ranking = 3 },
                    new() { Name = "NID Delhi",            Location = "New Delhi",   Ranking = 4 },
                    new() { Name = "Symbiosis School of Design", Location = "Pune",  Ranking = 5 },
                    new() { Name = "Rachana Sansad",       Location = "Mumbai",      Ranking = 6 },
                ]
            }),
            ("Fashion Design (B.Des)", new Course
            {
                Name = "Fashion Design (B.Des)",
                Description = "Garment construction, textile science, fashion illustration, and brand management. Prepares for India's growing fashion and retail industry.",
                Category = CourseCategory.Design, Stream = "Arts", SalaryRange = "₹3L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NIFT Delhi",           Location = "New Delhi",   Ranking = 1 },
                    new() { Name = "NIFT Mumbai",          Location = "Mumbai",      Ranking = 2 },
                    new() { Name = "Pearl Academy",        Location = "New Delhi",   Ranking = 3 },
                    new() { Name = "NIFT Bangalore",       Location = "Bangalore",   Ranking = 4 },
                    new() { Name = "Symbiosis School of Fashion", Location = "Pune", Ranking = 5 },
                    new() { Name = "Amity School of Fashion", Location = "Noida",   Ranking = 6 },
                ]
            }),
            ("Interior Design (B.Des)", new Course
            {
                Name = "Interior Design (B.Des)",
                Description = "Space planning, architectural drafting, material science, and sustainable design. Covers residential, commercial, and hospitality interiors.",
                Category = CourseCategory.Design, Stream = "Arts", SalaryRange = "₹4L - ₹20L per year",
                CollegeSuggestions =
                [
                    new() { Name = "NID Ahmedabad",        Location = "Ahmedabad",   Ranking = 1 },
                    new() { Name = "CEPT University",      Location = "Ahmedabad",   Ranking = 2 },
                    new() { Name = "Pearl Academy",        Location = "New Delhi",   Ranking = 3 },
                    new() { Name = "Srishti Manipal",      Location = "Bangalore",   Ranking = 4 },
                    new() { Name = "NIFT Chennai",         Location = "Chennai",     Ranking = 5 },
                ]
            }),
            ("Animation & VFX (B.Des / B.Sc)", new Course
            {
                Name = "Animation & VFX (B.Des / B.Sc)",
                Description = "2D/3D animation, visual effects, motion graphics, and game design. Industry-linked curriculum for film, gaming, and advertising careers.",
                Category = CourseCategory.Design, Stream = "Arts", SalaryRange = "₹4L - ₹25L per year",
                CollegeSuggestions =
                [
                    new() { Name = "Arena Animation (National)", Location = "Pan India", Ranking = 1 },
                    new() { Name = "Whistling Woods Int'l",Location = "Mumbai",      Ranking = 2 },
                    new() { Name = "MIT Institute of Design",Location = "Pune",      Ranking = 3 },
                    new() { Name = "Frameboxx Animation", Location = "Mumbai",       Ranking = 4 },
                    new() { Name = "Maac (MAAC) Centres",  Location = "Pan India",   Ranking = 5 },
                ]
            }),
            ("Product Design (B.Des)", new Course
            {
                Name = "Product Design (B.Des)",
                Description = "Industrial design, ergonomics, prototyping, and UX design. Bridges engineering and creativity to build consumer and industrial products.",
                Category = CourseCategory.Design, Stream = "Arts", SalaryRange = "₹5L - ₹30L per year",
                CollegeSuggestions =
                [
                    new() { Name = "IIT Bombay IDC",       Location = "Mumbai",      Ranking = 1 },
                    new() { Name = "NID Ahmedabad",        Location = "Ahmedabad",   Ranking = 2 },
                    new() { Name = "IIT Delhi Design",     Location = "New Delhi",   Ranking = 3 },
                    new() { Name = "MIT Institute of Design", Location = "Pune",     Ranking = 4 },
                    new() { Name = "Srishti Manipal",      Location = "Bangalore",   Ranking = 5 },
                ]
            }),
        };

        var existingNames = await db.Courses.Select(c => c.Name).ToHashSetAsync();
        var newCourses = allCourses
            .Where(c => !existingNames.Contains(c.Name))
            .Select(c => c.Data)
            .ToList();

        if (newCourses.Count > 0)
        {
            db.Courses.AddRange(newCourses);
            await db.SaveChangesAsync();
        }
    }

    private static async Task FixCourseStreamsAsync(AppDbContext db)
    {
        // Map course names to correct Plus Two stream values
        var streamMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            // Science-PCM
            ["Computer Science Engineering"]          = "Science-PCM",
            ["Electronics & Communication Engineering"] = "Science-PCM",
            ["Mechanical Engineering"]                = "Science-PCM",
            ["Civil Engineering"]                     = "Science-PCM",
            ["Data Science & Artificial Intelligence"]= "Science-PCM",
            ["B.Sc Physics"]                          = "Science-PCM",
            ["B.Sc Chemistry"]                        = "Science-PCM",
            ["B.Sc Mathematics"]                      = "Science-PCM",
            // Science-PCB
            ["Medicine (MBBS)"]                       = "Science-PCB",
            ["BDS (Dental Surgery)"]                  = "Science-PCB",
            ["Pharmacy (B.Pharm)"]                    = "Science-PCB",
            ["Nursing (B.Sc)"]                        = "Science-PCB",
            ["Physiotherapy (BPT)"]                   = "Science-PCB",
            ["B.Sc Biotechnology"]                    = "Science-PCB",
            // Commerce
            ["Commerce & MBA"]                        = "Commerce",
            ["Chartered Accountancy (CA)"]            = "Commerce",
            ["Banking & Finance (BBA)"]               = "Commerce",
            ["Economics (BA / BSc)"]                  = "Commerce",
            // Arts (Humanities — Law, Journalism, Psychology, Literature)
            ["BA LLB (Integrated Law)"]               = "Arts",
            ["Corporate Law (LLM)"]                   = "Arts",
            ["Criminal Law & Forensic Science"]       = "Arts",
            ["Journalism & Mass Communication"]       = "Arts",
            ["BA English Literature"]                 = "Arts",
            ["BA Psychology"]                         = "Arts",
            ["Film & Television Production"]          = "Arts",
            // Design (Visual, Creative, Applied Design)
            ["Fine Arts & Design"]                    = "Design",
            ["Fashion Design (B.Des)"]                = "Design",
            ["Interior Design (B.Des)"]               = "Design",
            ["Animation & VFX (B.Des / B.Sc)"]       = "Design",
            ["Product Design (B.Des)"]                = "Design",
        };

        var courses = await db.Courses.IgnoreQueryFilters().ToListAsync();
        bool changed = false;
        foreach (var course in courses)
        {
            if (streamMap.TryGetValue(course.Name, out var correctStream) && course.Stream != correctStream)
            {
                course.Stream = correctStream;
                changed = true;
            }
        }
        if (changed) await db.SaveChangesAsync();
    }

    private static QuizAnswerOption O(string text, int score) => new() { OptionText = text, Score = score };
}
