using System;
using FitnessApp.Enums;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("Npgsql:Enum:abonelik_durum_enum", "aktif,pasif")
                .Annotation("Npgsql:Enum:cinsiyet_enum", "erkek,kadin")
                .Annotation("Npgsql:Enum:giris_durum_enum", "cikis,giris")
                .Annotation("Npgsql:Enum:izin_durumu_enum", "calisiyor,izinli")
                .Annotation("Npgsql:Enum:odeme_tipi_enum", "banka,kredi_karti")
                .Annotation("Npgsql:Enum:randevu_durum_enum", "beklemede,iptal,onaylandi")
                .Annotation("Npgsql:Enum:randevu_tur_enum", "grup,ozel")
                .Annotation("Npgsql:Enum:rol_tipi", "admin,antrenor,uye")
                .Annotation("Npgsql:Enum:zorluk_tipi", "kolay,orta,zor");

            migrationBuilder.CreateTable(
                name: "bildirimler",
                columns: table => new
                {
                    bildirim_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    baslik = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    mesaj = table.Column<string>(type: "text", nullable: false),
                    olusturulma_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    olusturulma_saati = table.Column<TimeSpan>(type: "interval", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_bildirimler", x => x.bildirim_id);
                });

            migrationBuilder.CreateTable(
                name: "dogrulamakodlari",
                columns: table => new
                {
                    kod_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    email = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    kod = table.Column<string>(type: "character varying(6)", maxLength: 6, nullable: false),
                    olusturma_zamani = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    bitis_zamani = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    kullanildi = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_dogrulamakodlari", x => x.kod_id);
                });

            migrationBuilder.CreateTable(
                name: "grupdersleri",
                columns: table => new
                {
                    grupders_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ders_ismi = table.Column<string>(type: "text", nullable: true),
                    tarih = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    max_katilimci = table.Column<int>(type: "integer", nullable: false),
                    aciklama = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_grupdersleri", x => x.grupders_id);
                });

            migrationBuilder.CreateTable(
                name: "hareketler",
                columns: table => new
                {
                    hareket_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    hareket_adi = table.Column<string>(type: "text", nullable: false),
                    zorluk_seviyesi = table.Column<Enums.zorluk_tipi>(type: "zorluk_tipi", nullable: false),
                    hareket_media = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hareketler", x => x.hareket_id);
                });

            migrationBuilder.CreateTable(
                name: "hazir_programlar",
                columns: table => new
                {
                    program_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    antrenor_id = table.Column<int>(type: "integer", nullable: false),
                    program_adi = table.Column<string>(type: "text", nullable: false),
                    olusturulma_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hazir_programlar", x => x.program_id);
                });

            migrationBuilder.CreateTable(
                name: "kategori",
                columns: table => new
                {
                    kategori_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    kategori_adi = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kategori", x => x.kategori_id);
                });

            migrationBuilder.CreateTable(
                name: "kullanici",
                columns: table => new
                {
                    kullanici_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    email = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ad = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    soyad = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    cinsiyet = table.Column<Enums.cinsiyet_enum>(type: "cinsiyet_enum", nullable: false),
                    dogum_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: true),
                    telefon = table.Column<string>(type: "text", nullable: true),
                    acil_durum_telefon = table.Column<string>(type: "text", nullable: true),
                    rol = table.Column<Enums.rol_tipi>(type: "rol_tipi", nullable: false),
                    kayit_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    token = table.Column<Guid>(type: "uuid", nullable: false),
                    myqr = table.Column<string>(type: "text", nullable: true),
                    gelme_sayisi = table.Column<int>(type: "integer", nullable: false),
                    fotograf = table.Column<string>(type: "text", nullable: true),
                    notlar = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kullanici", x => x.kullanici_id);
                });

            migrationBuilder.CreateTable(
                name: "kupon_limit",
                columns: table => new
                {
                    limit_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    max_gelme_sayisi = table.Column<int>(type: "integer", nullable: false),
                    ek_sure = table.Column<int>(type: "integer", nullable: false),
                    k_baslik = table.Column<string>(type: "text", nullable: true),
                    k_aciklama = table.Column<string>(type: "text", nullable: true),
                    k_aktifmi = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kupon_limit", x => x.limit_id);
                });

            migrationBuilder.CreateTable(
                name: "paket_ozellikleri",
                columns: table => new
                {
                    ozellik_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ozellik_adi = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_paket_ozellikleri", x => x.ozellik_id);
                });

            migrationBuilder.CreateTable(
                name: "salon",
                columns: table => new
                {
                    salon_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ad = table.Column<string>(type: "text", nullable: false),
                    adres = table.Column<string>(type: "text", nullable: false),
                    telefon = table.Column<string>(type: "text", nullable: false),
                    kapasite = table.Column<int>(type: "integer", nullable: false),
                    aktif_uye_sayisi = table.Column<int>(type: "integer", nullable: false),
                    token = table.Column<Guid>(type: "uuid", nullable: false),
                    qr_kod = table.Column<string>(type: "text", nullable: true),
                    aciklama = table.Column<string>(type: "text", nullable: true),
                    calisma_saati_baslangic = table.Column<TimeSpan>(type: "interval", nullable: false),
                    calisma_saati_bitis = table.Column<TimeSpan>(type: "interval", nullable: false),
                    web_sitesi = table.Column<string>(type: "text", nullable: true),
                    e_posta = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_salon", x => x.salon_id);
                });

            migrationBuilder.CreateTable(
                name: "salon_ozellikleri",
                columns: table => new
                {
                    ozellik_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ad = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_salon_ozellikleri", x => x.ozellik_id);
                });

            migrationBuilder.CreateTable(
                name: "uzmanliklar",
                columns: table => new
                {
                    uzmanlik_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    adi = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_uzmanliklar", x => x.uzmanlik_id);
                });

            migrationBuilder.CreateTable(
                name: "ders_gunleri",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    grup_ders_id = table.Column<int>(type: "integer", nullable: false),
                    gun = table.Column<string>(type: "text", nullable: true),
                    baslangic_saati = table.Column<TimeSpan>(type: "interval", nullable: false),
                    bitis_saati = table.Column<TimeSpan>(type: "interval", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ders_gunleri", x => x.id);
                    table.ForeignKey(
                        name: "FK_ders_gunleri_grupdersleri_grup_ders_id",
                        column: x => x.grup_ders_id,
                        principalTable: "grupdersleri",
                        principalColumn: "grupders_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "hazir_program_hareketler",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    program_id = table.Column<int>(type: "integer", nullable: false),
                    hareket_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hazir_program_hareketler", x => x.id);
                    table.ForeignKey(
                        name: "FK_hazir_program_hareketler_hareketler_hareket_id",
                        column: x => x.hareket_id,
                        principalTable: "hareketler",
                        principalColumn: "hareket_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_hazir_program_hareketler_hazir_programlar_program_id",
                        column: x => x.program_id,
                        principalTable: "hazir_programlar",
                        principalColumn: "program_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "hareket_kategori",
                columns: table => new
                {
                    hareket_id = table.Column<int>(type: "integer", nullable: false),
                    kategori_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hareket_kategori", x => new { x.hareket_id, x.kategori_id });
                    table.ForeignKey(
                        name: "FK_hareket_kategori_hareketler_hareket_id",
                        column: x => x.hareket_id,
                        principalTable: "hareketler",
                        principalColumn: "hareket_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_hareket_kategori_kategori_kategori_id",
                        column: x => x.kategori_id,
                        principalTable: "kategori",
                        principalColumn: "kategori_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "antrenorbilgi",
                columns: table => new
                {
                    antrenor_id = table.Column<int>(type: "integer", nullable: false),
                    saatlik_ucret = table.Column<decimal>(type: "numeric(10,2)", nullable: true),
                    izin_durumu = table.Column<Enums.izin_durumu_enum>(type: "izin_durumu_enum", nullable: false),
                    salon_id = table.Column<int>(type: "integer", nullable: false),
                    deneyim_yili = table.Column<int>(type: "integer", nullable: false),
                    aylik_uye_kapasitesi = table.Column<int>(type: "integer", nullable: false),
                    sertifika_yolu = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_antrenorbilgi", x => x.antrenor_id);
                    table.ForeignKey(
                        name: "FK_antrenorbilgi_kullanici",
                        column: x => x.antrenor_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "bildirimkullanici",
                columns: table => new
                {
                    bildirim_kullanici_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    bildirim_id = table.Column<int>(type: "integer", nullable: false),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    okundu = table.Column<bool>(type: "boolean", nullable: false),
                    okundugu_tarih = table.Column<DateTime>(type: "timestamp without time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_bildirimkullanici", x => x.bildirim_kullanici_id);
                    table.ForeignKey(
                        name: "FK_bildirimkullanici_bildirimler_bildirim_id",
                        column: x => x.bildirim_id,
                        principalTable: "bildirimler",
                        principalColumn: "bildirim_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_bildirimkullanici_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "dersantrenor",
                columns: table => new
                {
                    ders_id = table.Column<int>(type: "integer", nullable: false),
                    antrenor_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_dersantrenor", x => new { x.ders_id, x.antrenor_id });
                    table.ForeignKey(
                        name: "FK_dersantrenor_grupdersleri_ders_id",
                        column: x => x.ders_id,
                        principalTable: "grupdersleri",
                        principalColumn: "grupders_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_dersantrenor_kullanici_antrenor_id",
                        column: x => x.antrenor_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "derskatilim",
                columns: table => new
                {
                    katilim_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ders_id = table.Column<int>(type: "integer", nullable: false),
                    kullanici_id = table.Column<int>(type: "integer", nullable: true),
                    katilim_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_derskatilim", x => x.katilim_id);
                    table.ForeignKey(
                        name: "FK_derskatilim_grupdersleri_ders_id",
                        column: x => x.ders_id,
                        principalTable: "grupdersleri",
                        principalColumn: "grupders_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_derskatilim_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id");
                });

            migrationBuilder.CreateTable(
                name: "kullanici_program",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    program_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kullanici_program", x => x.id);
                    table.ForeignKey(
                        name: "FK_kullanici_program_hazir_programlar_program_id",
                        column: x => x.program_id,
                        principalTable: "hazir_programlar",
                        principalColumn: "program_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_kullanici_program_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "kuponlar",
                columns: table => new
                {
                    kupon_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    kupon_kodu = table.Column<string>(type: "text", nullable: false),
                    baslangic_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    bitis_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    aktif = table.Column<bool>(type: "boolean", nullable: false),
                    olusturma_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kuponlar", x => x.kupon_id);
                    table.ForeignKey(
                        name: "FK_kuponlar_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "olcumler",
                columns: table => new
                {
                    olcum_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    boy = table.Column<decimal>(type: "numeric(10,2)", nullable: false),
                    kilo = table.Column<decimal>(type: "numeric(10,2)", nullable: false),
                    tarih = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_olcumler", x => x.olcum_id);
                    table.ForeignKey(
                        name: "FK_olcumler_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "randevular",
                columns: table => new
                {
                    randevu_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    antrenor_id = table.Column<int>(type: "integer", nullable: false),
                    baslangic_zamani = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    bitis_zamani = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    tur = table.Column<Enums.randevu_tur_enum>(type: "randevu_tur_enum", nullable: false),
                    durum = table.Column<Enums.randevu_durum_enum>(type: "randevu_durum_enum", nullable: false),
                    olusturma_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_randevular", x => x.randevu_id);
                    table.ForeignKey(
                        name: "FK_randevular_kullanici_antrenor_id",
                        column: x => x.antrenor_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "salongiriscikis",
                columns: table => new
                {
                    giris_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    salon_id = table.Column<int>(type: "integer", nullable: false),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    giris_zamani = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    cikis_zamani = table.Column<DateTime>(type: "timestamp without time zone", nullable: true),
                    durum = table.Column<Enums.giris_durum_enum>(type: "giris_durum_enum", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_salongiriscikis", x => x.giris_id);
                    table.ForeignKey(
                        name: "FK_salongiriscikis_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "sohbet_gecmisi",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    role = table.Column<string>(type: "text", nullable: false),
                    icerik = table.Column<string>(type: "text", nullable: false),
                    tarih = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sohbet_gecmisi", x => x.id);
                    table.ForeignKey(
                        name: "FK_sohbet_gecmisi_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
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
                    fiyat = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    sure_gun = table.Column<int>(type: "integer", nullable: false),
                    populer = table.Column<bool>(type: "boolean", nullable: false)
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

            migrationBuilder.CreateTable(
                name: "salon_ozellik_rel",
                columns: table => new
                {
                    salon_id = table.Column<int>(type: "integer", nullable: false),
                    ozellik_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_salon_ozellik_rel", x => new { x.salon_id, x.ozellik_id });
                    table.ForeignKey(
                        name: "FK_salon_ozellik_rel_salon_ozellikleri_ozellik_id",
                        column: x => x.ozellik_id,
                        principalTable: "salon_ozellikleri",
                        principalColumn: "ozellik_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_salon_ozellik_rel_salon_salon_id",
                        column: x => x.salon_id,
                        principalTable: "salon",
                        principalColumn: "salon_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "antrenor_uzmanlik",
                columns: table => new
                {
                    antrenor_id = table.Column<int>(type: "integer", nullable: false),
                    uzmanlik_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_antrenor_uzmanlik", x => new { x.antrenor_id, x.uzmanlik_id });
                    table.ForeignKey(
                        name: "FK_AntrenorUzmanlik_AntrenorBilgi",
                        column: x => x.antrenor_id,
                        principalTable: "antrenorbilgi",
                        principalColumn: "antrenor_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AntrenorUzmanlik_Uzmanlik",
                        column: x => x.uzmanlik_id,
                        principalTable: "uzmanliklar",
                        principalColumn: "uzmanlik_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "antrenorcalismagunleri",
                columns: table => new
                {
                    antrenor_id = table.Column<int>(type: "integer", nullable: false),
                    gun = table.Column<string>(type: "text", nullable: false),
                    calisma_id = table.Column<int>(type: "integer", nullable: false),
                    dolu = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_antrenorcalismagunleri", x => new { x.antrenor_id, x.gun });
                    table.ForeignKey(
                        name: "FK_antrenorcalismagunleri_antrenorbilgi_antrenor_id",
                        column: x => x.antrenor_id,
                        principalTable: "antrenorbilgi",
                        principalColumn: "antrenor_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "randevuuye",
                columns: table => new
                {
                    randevu_id = table.Column<int>(type: "integer", nullable: false),
                    uye_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_randevuuye", x => new { x.randevu_id, x.uye_id });
                    table.ForeignKey(
                        name: "FK_randevuuye_kullanici_uye_id",
                        column: x => x.uye_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_randevuuye_randevular_randevu_id",
                        column: x => x.randevu_id,
                        principalTable: "randevular",
                        principalColumn: "randevu_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "abonelikler",
                columns: table => new
                {
                    abonelik_id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    kullanici_id = table.Column<int>(type: "integer", nullable: false),
                    paket_id = table.Column<int>(type: "integer", nullable: false),
                    baslangic_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    bitis_tarihi = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    durum = table.Column<Enums.abonelik_durum_enum>(type: "abonelik_durum_enum", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_abonelikler", x => x.abonelik_id);
                    table.ForeignKey(
                        name: "FK_abonelikler_kullanici_kullanici_id",
                        column: x => x.kullanici_id,
                        principalTable: "kullanici",
                        principalColumn: "kullanici_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_abonelikler_paketler_paket_id",
                        column: x => x.paket_id,
                        principalTable: "paketler",
                        principalColumn: "paket_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "paket_ozellik_atama",
                columns: table => new
                {
                    paket_id = table.Column<int>(type: "integer", nullable: false),
                    ozellik_id = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_paket_ozellik_atama", x => new { x.paket_id, x.ozellik_id });
                    table.ForeignKey(
                        name: "FK_paket_ozellik_atama_paket_ozellikleri_ozellik_id",
                        column: x => x.ozellik_id,
                        principalTable: "paket_ozellikleri",
                        principalColumn: "ozellik_id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_paket_ozellik_atama_paketler_paket_id",
                        column: x => x.paket_id,
                        principalTable: "paketler",
                        principalColumn: "paket_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_abonelikler_kullanici_id",
                table: "abonelikler",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_abonelikler_paket_id",
                table: "abonelikler",
                column: "paket_id");

            migrationBuilder.CreateIndex(
                name: "IX_antrenor_uzmanlik_uzmanlik_id",
                table: "antrenor_uzmanlik",
                column: "uzmanlik_id");

            migrationBuilder.CreateIndex(
                name: "IX_bildirimkullanici_bildirim_id",
                table: "bildirimkullanici",
                column: "bildirim_id");

            migrationBuilder.CreateIndex(
                name: "IX_bildirimkullanici_kullanici_id",
                table: "bildirimkullanici",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_ders_gunleri_grup_ders_id",
                table: "ders_gunleri",
                column: "grup_ders_id");

            migrationBuilder.CreateIndex(
                name: "IX_dersantrenor_antrenor_id",
                table: "dersantrenor",
                column: "antrenor_id");

            migrationBuilder.CreateIndex(
                name: "IX_derskatilim_ders_id",
                table: "derskatilim",
                column: "ders_id");

            migrationBuilder.CreateIndex(
                name: "IX_derskatilim_kullanici_id",
                table: "derskatilim",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_hareket_kategori_kategori_id",
                table: "hareket_kategori",
                column: "kategori_id");

            migrationBuilder.CreateIndex(
                name: "IX_hazir_program_hareketler_hareket_id",
                table: "hazir_program_hareketler",
                column: "hareket_id");

            migrationBuilder.CreateIndex(
                name: "IX_hazir_program_hareketler_program_id",
                table: "hazir_program_hareketler",
                column: "program_id");

            migrationBuilder.CreateIndex(
                name: "IX_kullanici_program_kullanici_id",
                table: "kullanici_program",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_kullanici_program_program_id",
                table: "kullanici_program",
                column: "program_id");

            migrationBuilder.CreateIndex(
                name: "IX_kuponlar_kullanici_id",
                table: "kuponlar",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_olcumler_kullanici_id",
                table: "olcumler",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_paket_ozellik_atama_ozellik_id",
                table: "paket_ozellik_atama",
                column: "ozellik_id");

            migrationBuilder.CreateIndex(
                name: "IX_paketler_salon_id",
                table: "paketler",
                column: "salon_id");

            migrationBuilder.CreateIndex(
                name: "IX_randevular_antrenor_id",
                table: "randevular",
                column: "antrenor_id");

            migrationBuilder.CreateIndex(
                name: "IX_randevuuye_randevu_id",
                table: "randevuuye",
                column: "randevu_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_randevuuye_uye_id",
                table: "randevuuye",
                column: "uye_id");

            migrationBuilder.CreateIndex(
                name: "IX_salon_ozellik_rel_ozellik_id",
                table: "salon_ozellik_rel",
                column: "ozellik_id");

            migrationBuilder.CreateIndex(
                name: "IX_salongiriscikis_kullanici_id",
                table: "salongiriscikis",
                column: "kullanici_id");

            migrationBuilder.CreateIndex(
                name: "IX_sohbet_gecmisi_kullanici_id",
                table: "sohbet_gecmisi",
                column: "kullanici_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "abonelikler");

            migrationBuilder.DropTable(
                name: "antrenor_uzmanlik");

            migrationBuilder.DropTable(
                name: "antrenorcalismagunleri");

            migrationBuilder.DropTable(
                name: "bildirimkullanici");

            migrationBuilder.DropTable(
                name: "ders_gunleri");

            migrationBuilder.DropTable(
                name: "dersantrenor");

            migrationBuilder.DropTable(
                name: "derskatilim");

            migrationBuilder.DropTable(
                name: "dogrulamakodlari");

            migrationBuilder.DropTable(
                name: "hareket_kategori");

            migrationBuilder.DropTable(
                name: "hazir_program_hareketler");

            migrationBuilder.DropTable(
                name: "kullanici_program");

            migrationBuilder.DropTable(
                name: "kupon_limit");

            migrationBuilder.DropTable(
                name: "kuponlar");

            migrationBuilder.DropTable(
                name: "olcumler");

            migrationBuilder.DropTable(
                name: "paket_ozellik_atama");

            migrationBuilder.DropTable(
                name: "randevuuye");

            migrationBuilder.DropTable(
                name: "salon_ozellik_rel");

            migrationBuilder.DropTable(
                name: "salongiriscikis");

            migrationBuilder.DropTable(
                name: "sohbet_gecmisi");

            migrationBuilder.DropTable(
                name: "uzmanliklar");

            migrationBuilder.DropTable(
                name: "antrenorbilgi");

            migrationBuilder.DropTable(
                name: "bildirimler");

            migrationBuilder.DropTable(
                name: "grupdersleri");

            migrationBuilder.DropTable(
                name: "kategori");

            migrationBuilder.DropTable(
                name: "hareketler");

            migrationBuilder.DropTable(
                name: "hazir_programlar");

            migrationBuilder.DropTable(
                name: "paket_ozellikleri");

            migrationBuilder.DropTable(
                name: "paketler");

            migrationBuilder.DropTable(
                name: "randevular");

            migrationBuilder.DropTable(
                name: "salon_ozellikleri");

            migrationBuilder.DropTable(
                name: "salon");

            migrationBuilder.DropTable(
                name: "kullanici");
        }
    }
}
