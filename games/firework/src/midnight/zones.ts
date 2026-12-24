/**
 * The hand list: every UTC offset in use on New Year's night 2027, east to west, with a zone to ask
 * Intl about and a few well-known places. Offsets are minutes, as in force on that night (so New
 * Zealand and the Chathams are on summer time). UTC−12 has no inhabitants and is left out.
 */
export interface Zone {
  offset: number;
  zone: string;
  en: string[];
  bn: string[];
}

const z = (hours: number, zone: string, en: string, bn: string): Zone => ({
  offset: Math.round(hours * 60),
  zone,
  en: en.split(', '),
  bn: bn.split(', '),
});

export const ZONES: readonly Zone[] = [
  z(14, 'Pacific/Kiritimati', 'Kiritimati', 'কিরিতিমাতি'),
  z(13.75, 'Pacific/Chatham', 'Chatham Islands', 'চ্যাথাম দ্বীপপুঞ্জ'),
  z(13, 'Pacific/Auckland', 'Auckland, Apia, Nukuʻalofa', 'অকল্যান্ড, আপিয়া, নুকুআলোফা'),
  z(12, 'Pacific/Fiji', 'Suva, Tarawa', 'সুভা, তারাওয়া'),
  z(11, 'Australia/Sydney', 'Sydney, Melbourne, Honiara', 'সিডনি, মেলবোর্ন, হোনিয়ারা'),
  z(10.5, 'Australia/Adelaide', 'Adelaide', 'অ্যাডিলেড'),
  z(10, 'Australia/Brisbane', 'Brisbane, Port Moresby, Guam', 'ব্রিসবেন, পোর্ট মোর্সবি, গুয়াম'),
  z(9.5, 'Australia/Darwin', 'Darwin', 'ডারউইন'),
  z(9, 'Asia/Tokyo', 'Tokyo, Seoul, Pyongyang', 'টোকিও, সিউল, পিয়ংইয়ং'),
  z(8.75, 'Australia/Eucla', 'Eucla', 'ইউক্লা'),
  z(8, 'Asia/Shanghai', 'Beijing, Singapore, Manila', 'বেইজিং, সিঙ্গাপুর, ম্যানিলা'),
  z(7, 'Asia/Bangkok', 'Bangkok, Jakarta, Hanoi', 'ব্যাংকক, জাকার্তা, হ্যানয়'),
  z(6.5, 'Asia/Yangon', 'Yangon', 'ইয়াঙ্গুন'),
  z(6, 'Asia/Dhaka', 'Dhaka, Thimphu, Bishkek', 'ঢাকা, থিম্পু, বিশকেক'),
  z(5.75, 'Asia/Kathmandu', 'Kathmandu', 'কাঠমান্ডু'),
  z(5.5, 'Asia/Kolkata', 'Delhi, Kolkata, Colombo', 'দিল্লি, কলকাতা, কলম্বো'),
  z(5, 'Asia/Karachi', 'Karachi, Tashkent, Malé', 'করাচি, তাশখন্দ, মালে'),
  z(4.5, 'Asia/Kabul', 'Kabul', 'কাবুল'),
  z(4, 'Asia/Dubai', 'Dubai, Baku, Tbilisi', 'দুবাই, বাকু, তিবলিসি'),
  z(3.5, 'Asia/Tehran', 'Tehran', 'তেহরান'),
  z(3, 'Africa/Nairobi', 'Nairobi, Riyadh, Moscow', 'নাইরোবি, রিয়াদ, মস্কো'),
  z(2, 'Africa/Cairo', 'Cairo, Athens, Johannesburg', 'কায়রো, এথেন্স, জোহানেসবার্গ'),
  z(1, 'Europe/Paris', 'Paris, Berlin, Lagos', 'প্যারিস, বার্লিন, লাগোস'),
  z(0, 'Europe/London', 'London, Accra, Lisbon', 'লন্ডন, আক্রা, লিসবন'),
  z(-1, 'Atlantic/Cape_Verde', 'Praia, Ponta Delgada', 'প্রাইয়া, পোন্তা দেলগাদা'),
  z(-2, 'America/Noronha', 'Fernando de Noronha, Nuuk', 'ফের্নান্দো দে নরোনিয়া, নুক'),
  z(-3, 'America/Sao_Paulo', 'São Paulo, Buenos Aires', 'সাও পাওলো, বুয়েন্স আয়ার্স'),
  z(-3.5, 'America/St_Johns', 'St. John’s', 'সেন্ট জন্স'),
  z(-4, 'America/Halifax', 'Halifax, Caracas, La Paz', 'হ্যালিফ্যাক্স, কারাকাস, লা পাজ'),
  z(-5, 'America/New_York', 'New York, Toronto, Lima', 'নিউ ইয়র্ক, টরন্টো, লিমা'),
  z(-6, 'America/Chicago', 'Chicago, Mexico City', 'শিকাগো, মেক্সিকো সিটি'),
  z(-7, 'America/Denver', 'Denver, Phoenix', 'ডেনভার, ফিনিক্স'),
  z(-8, 'America/Los_Angeles', 'Los Angeles, San Francisco', 'লস অ্যাঞ্জেলেস, সান ফ্রান্সিসকো'),
  z(-9, 'America/Anchorage', 'Anchorage', 'অ্যাঙ্কোরেজ'),
  z(-9.5, 'Pacific/Marquesas', 'Marquesas Islands', 'মার্কেসাস দ্বীপপুঞ্জ'),
  z(-10, 'Pacific/Honolulu', 'Honolulu, Papeete', 'হনলুলু, পাপিতি'),
  z(-11, 'Pacific/Pago_Pago', 'Pago Pago, Alofi', 'পাগো পাগো, আলোফি'),
];
