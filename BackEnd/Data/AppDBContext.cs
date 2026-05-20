using BackEnd;
using Microsoft.EntityFrameworkCore;



namespace Backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

       
        public DbSet<Account> Accounts { get; set; }
        public DbSet<Dungcu> Dungcus { get; set; }
    }
}