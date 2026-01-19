namespace backend.Models
{
    using System;
    [Table("AntrenorIzin")]
    public class AntrenorIzin
    {
        [Key]
        public int Id { get; set; }

        public int AntrenorId { get; set; }

        [Required]
        public DateTime BaslangicTarihi { get; set; }

        [Required]
        public DateTime BitisTarihi { get; set; }


        [ForeignKey("AntrenorId")]
        public AntrenorBilgi AntrenorBilgi { get; set; }
    }   
}