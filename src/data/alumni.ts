import type { AlumniName, AlumniLocation } from '../types/alumni.ts';
/* ==========================================================================
   CONQUEROR GENERATION — alumni data
   Original names, order and location counts preserved from stage 1.
   ========================================================================== */

/* ---------------------------------------------
   DAFTAR NAMA 42 ALUMNI — DINDING NAMA
   Ganti isi array di bawah ini dengan nama asli.
   Urutan penulisan = urutan tampil di website.
   Boleh alfabetis atau bebas, terserah kalian.
--------------------------------------------- */
export const ALUMNI_NAMES: readonly AlumniName[] = [
  "Wildan Fahmi Hasibuan", "Syahrial Akbar Panggabean", "Kiki Aryani", "Sri Muliani", "Zaki Mubarak",
  "Muhammaf Fachri Afdilla Tanjung", "Ridho Fauzan", "Anitia Wulandari Pasaribu", "Rizky Junita", "Indah Safitri",
  "Yusradit", "Rendra Hadi Simanjuntak", "Ahmad Reza Gustiawan", "Haikal Panggabean", "Surya Ganda",
  "Aulya Rahman", "Fathurrahman An Naufal", "Chairul Arif Pasaribu", "Nurhidayat Lubis", "Feriza Hidayat",
  "Rizky Ramaidil Panggabean", "Ilham Dongoran", "Ilham Syah Pasaribu", "Rahmat Mangiring Rizky Hutagalung", "Yusran Nazra Rangkuti",
  "Satria Darmawan", "Azis Azara", "Ari Suryadi Simorangkir", "Janwar Saleh Pasaribu", "Aldiansyah Tambunan",
  "Nabil Adillah Supardy", "Siti Adzkia Khairunnisa", "Hasanah Artaty", "Bella Tri Ananda", "Rezky Revalisa",
  "Kartika", "Rahmadhani Meuraxa", "Fathurrahma Syahraini", "Nur Hafiza Maharaja", "Gita Febiana Al Faiza Rambe",
  "Fazriah Aulia", "Sri Putri Aditya"
];

/* ---------------------------------------------
   DAFTAR SEBARAN KOTA ALUMNI — PETA SEBARAN
   Ganti isi array di bawah ini dengan data asli:
   name  = nama kota/daerah
   count = jumlah alumni di kota itu
   (Total seluruh "count" idealnya = ALUMNI_NAMES.length)
--------------------------------------------- */
export const ALUMNI_CITIES: readonly AlumniLocation[] = [
  { name: "Medan",      count: 12 },
  { name: "Padang",     count: 6  },
  { name: "Pekanbaru",  count: 3  },
  { name: "Pandan",     count: 3  },
  { name: "Bandung",    count: 1  },
  { name: "Yogyakarta", count: 1  },
  { name: "Sibolga",    count: 3  },
  { name: "Lumut",      count: 3  },
  { name: "Aceh",       count: 3  },
  { name: "Bukittinggi", count: 1 },
  { name: "Padang Sidempuan", count: 2 },
  { name: "Sorkam",   count: 1 },
  { name: "Pinang Sori",   count: 1 },
  { name: "Batam",   count: 1 },
  { name: "Kota Pinang",   count: 1 }
];
