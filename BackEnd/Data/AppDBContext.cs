using BackEnd.Model;
using Microsoft.EntityFrameworkCore;



namespace BackEnd.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

       
        public DbSet<Khoa> Khoas { get; set; }
        public DbSet<DungCu> DungCus { get; set; }
        public DbSet<DangKyDungCu> DangKyDungCus { get; set; }
        public DbSet<ChiTietDangKy> ChiTietDangKys { get; set; }
        public DbSet<Khoa_DungCu> Khoa_DungCus { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure Khoa
            modelBuilder.Entity<Khoa>().ToTable("Khoa")
                .HasKey(k => k.KhoaID);
            modelBuilder.Entity<Khoa>()
                .HasIndex(k => k.Tai_Khoan)
                .IsUnique();

            // Configure DungCu
            modelBuilder.Entity<DungCu>().ToTable("DungCu")
                .HasKey(d => d.DungCuID);

            // Configure Khoa_DungCu
            modelBuilder.Entity<Khoa_DungCu>().ToTable("Khoa_DungCu")
                .HasKey(kd => kd.Khoa_DungCuID);
            modelBuilder.Entity<Khoa_DungCu>()
                .HasOne(kd => kd.Khoa)
                .WithMany(k => k.Khoa_DungCus)
                .HasForeignKey(kd => kd.KhoaID);
            modelBuilder.Entity<Khoa_DungCu>()
                .HasOne(kd => kd.DungCu)
                .WithMany(d => d.Khoa_DungCus)
                .HasForeignKey(kd => kd.DungCuID);

            // Configure DangKyDungCu
            modelBuilder.Entity<DangKyDungCu>().ToTable("DangKyDungCu")
                .HasKey(d => d.DangKyDungCuID);
            modelBuilder.Entity<DangKyDungCu>()
                .HasOne(d => d.Khoa)
                .WithMany(k => k.DangKyDungCus)
                .HasForeignKey(d => d.KhoaID);

            // Configure ChiTietDangKy
            modelBuilder.Entity<ChiTietDangKy>().ToTable("ChiTietDangKy")
                .HasKey(c => c.ChiTietDangKyID);
            modelBuilder.Entity<ChiTietDangKy>()
                .HasOne(c => c.DangKyDungCu)
                .WithMany(d => d.ChiTietDangKys)
                .HasForeignKey(c => c.DangKyDungCuID);
            modelBuilder.Entity<ChiTietDangKy>()
                .HasOne(c => c.DungCu)
                .WithMany(d => d.ChiTietDangKys)
                .HasForeignKey(c => c.DungCuID);
        }
    }
}