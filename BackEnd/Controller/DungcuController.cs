using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
namespace BackEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DungcuController : ControllerBase
    {
        private readonly string connectionString = "Server=localhost;Database=SinhTo;Integrated Security=true;Trusted_Connection=True;TrustServerCertificate=True;";

        [HttpGet]
        public ActionResult<List<Dungcu>> GetDanhSachDungCu()
        {
            List<Dungcu> listDungCu = new List<Dungcu>();

            try
            {
                using (SqlConnection conn = new SqlConnection(connectionString))
                {
                    conn.Open();
                    string sql = "SELECT STT, TenDungCu, DVT, CoSoKho, HienCo, GhiChu FROM DungCu";


                    using (SqlCommand cmd = new SqlCommand(sql, conn))
                    {
                        using (SqlDataReader reader = cmd.ExecuteReader())
                        {
                            while (reader.Read())
                            {
                                listDungCu.Add(new Dungcu
                                {
                                    STT = Convert.ToInt32(reader["STT"]),
                                    TenDungCu = reader["TenDungCu"].ToString(),
                                    DVT = reader["DVT"].ToString(),
                                    CoSoKho = reader["CoSoKho"] != DBNull.Value ? Convert.ToInt32(reader["CoSoKho"]) : 0,
                                    HienCo = reader["HienCo"] != DBNull.Value ? Convert.ToInt32(reader["HienCo"]) : 0,
                                    GhiChu = reader["GhiChu"]?.ToString() ?? ""
                                });
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Lỗi lấy dữ liệu: " + ex.Message });
            }

            return Ok(listDungCu);
        }
    }
}