using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddPaketSalonRelation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "salon",
                columns: table => new
                {
                    salon_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ad = table.Column<string>(type: "text", nullable: false),
                    adres = table.Column<string>(type: "text", nullable: false),
                    telefon = table.Column<string>(type: "text", nullable: false),
                    kapasite = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_salon", x => x.salon_id);
                });

            migrationBuilder.CreateTable(
                name: "paketler",
                columns: table => new
                {
                    paket_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    salon_id = table.Column<int>(type: "integer", nullable: false),
                    paket_adi = table.Column<string>(type: "text", nullable: false),
                    paket_detayi = table.Column<string>(type: "text", nullable: false),
                    fiyat = table.Column<decimal>(type: "numeric", nullable: false),
                    sure_gun = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_paketler", x => x.paket_id);
                    table.ForeignKey(
                        name: "FK_paketler_salon_salon_id",
                        column: x => x.salon_id,
                        principalTable: "salon",
                        principalColumn: "salon_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_paketler_salon_id",
                table: "paketler",
                column: "salon_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "paketler");

            migrationBuilder.DropTable(
                name: "salon");
        }
    }
}
