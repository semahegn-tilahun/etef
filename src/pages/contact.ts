import { renderNavbar, renderFooter, renderMobileToc } from "../layout";
import type { Lang } from "../i18n";

export function renderContact(lang: Lang): string {
  const isAm = lang === "አማ";

  return `
    ${renderNavbar("/contact", lang)}

    <main class="figma-contact font-sans bg-slate-50/50 pb-16">
      <!-- 1. HERO SECTION (Figma uniform 789px x 186px card + lavender lower strip + right text overlay) -->
      <section class="relative flex flex-col sm:flex-row sm:items-end sm:h-[380px] lg:h-[400px] overflow-hidden bg-slate-900">
        <img 
          src="/images/contact_hero_clean.jpg" 
          alt="ETEF Secretariat Office" 
          class="w-full aspect-[16/9] sm:aspect-auto sm:absolute sm:inset-0 sm:h-full object-cover object-center filter brightness-[0.90]" 
        />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/60 via-slate-950/20 to-transparent"></div>

        <!-- Horizontal light-lavender translucent accent strip below dark blue card (Figma exact) -->
        <div class="absolute left-0 bottom-0 w-[50%] md:w-[44%] lg:w-[41%] h-6 sm:h-7 bg-[#8ea4d4]/70 backdrop-blur-xs z-10 pointer-events-none hidden sm:block"></div>

        <!-- Hero Content Wrapper aligned flush with max-w-7xl container (matching user uploaded image) -->
        <div class="relative z-20 w-full sm:pb-7 bg-[#00158a] sm:bg-transparent pointer-events-auto">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div class="relative w-full max-w-[295px] sm:max-w-[680px] lg:max-w-[730px] h-auto sm:h-[186px] text-white flex flex-col justify-between py-2.5 sm:py-5 pr-8 sm:pr-20">
              <!-- Left Blue Translucent Chamfered Background extending from viewport left edge to right chamfer -->
              <div class="absolute inset-y-0 bg-[#00158a]/45 backdrop-blur-[1px] border-t border-r border-white/20 shadow-xl pointer-events-none"
                   style="left: -100vw; right: 0; clip-path: polygon(0 0, calc(100% - 90px) 0, 100% 50%, 100% 100%, 0 100%);"></div>

              <!-- Top Content -->
              <div class="relative z-10">
                <span class="inline-block text-[9.5px] sm:text-xs font-medium uppercase tracking-wider text-white/90 mb-0.5 sm:mb-1">
                  ${isAm ? "እርዳታ ወይም አስተያየት ይፈልጋሉ?" : "Need Help or any suggestion?"}
                </span>
                <h1 class="text-sm sm:text-[28px] font-bold text-white tracking-tight leading-tight mb-1.5 sm:mb-2">
                  ${isAm ? "ያግኙን" : "Contact Us"}
                </h1>
              </div>
              
              <!-- Social Icons Row (Figma exact: Telegram, Facebook, X, LinkedIn) -->
              <div class="relative z-10 flex items-center gap-4 text-white text-xs sm:text-base pb-0.5 sm:pb-1">
                <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="X Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="hover:text-blue-200 transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Hero Text Overlay (Figma Screenshot 1) -->
        <div class="hidden lg:block absolute right-8 sm:right-12 bottom-12 z-20 max-w-md text-right pointer-events-none">
          <p class="text-white/90 text-xs sm:text-[13px] font-medium leading-relaxed drop-shadow-md">
            ${isAm 
              ? "የወሰኑት የባለሙያዎች ቡድናችን የኢትዮጵያን የትራንስፖርት አሠሪዎች ለመደገፍ ዝግጁ ነው። ለአባልነት ጥያቄዎች፣ የሕግ ድጋፍ ወይም ጠቅላላ መረጃ ያግኙን።" 
              : "Our Dedicated Team Is Here To Support Ethiopian Transport Employers. Reach Out For Membership Inquiries, Regulatory Support, Or General Questions"}
          </p>
        </div>
      </section>

      <!-- 2. CHAMFERED BRIDGE SECTION HEADER CARD (Figma exact: Screenshot 1) -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-30 mb-8">
        <div class="bg-white rounded-none p-6 sm:p-8 shadow-xs border border-slate-200/80" 
             style="clip-path: polygon(0 0, calc(100% - 50px) 0, 100% 50px, 100% 100%, 0 100%);">
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight leading-tight">
            ${isAm ? "ያግኙን" : "Contact Us"}
          </h2>
          <span class="text-sm sm:text-base font-semibold text-slate-700 block mt-0.5">
            ${isAm ? "የቀጥታ ግንኙነት" : "Get In Touch"}
          </span>
          <p class="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed mt-2 max-w-3xl">
            ${isAm 
              ? "ዋና መሥሪያ ቤታችንን በአካል መጎብኘት፣ በስልክ መደወል ወይም ኢሜይል መላክ ቢፈልጉ፣ እርስዎን ለማገልገል ሁልጊዜ ዝግጁ ነን።" 
              : "Whether You Prefer To Visit Our Headquarters, Call Our Dedicated Lines, Or Send An Email, We Are Ready To Assist You."}
          </p>
        </div>
      </section>

      <!-- 3. TWO-COLUMN LAYOUT (Figma exact Left Sticky Sidebar + Right Rich Content: Screenshot 2 & 3) -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          <!-- MOBILE TABLE OF CONTENTS (Condensed button matching ILO mobile template) -->
          ${renderMobileToc(lang, [
            { href: "#headquarters", label: isAm ? "ዋናው መሥሪያ ቤት" : "Headquarters" },
            { href: "#phone", label: isAm ? "ስልክ" : "Phone" },
            { href: "#email", label: isAm ? "ኢሜይል" : "Email" },
            { href: "#working-hours", label: isAm ? "የሥራ ሰዓት" : "Working Hours" },
            { href: "#send-message", label: isAm ? "መልዕክት ይላኩ" : "Send Message" },
            { href: "#location-map", label: isAm ? "የካርታ አድራሻ" : "Location On Map" },
          ])}

          <!-- LEFT STICKY SIDEBAR (Desktop only; Figma exact 6 navigation buttons with down arrows) -->
          <aside class="hidden lg:block lg:col-span-3 space-y-2 sticky top-24 z-30">
            <a href="#headquarters" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ዋናው መሥሪያ ቤት" : "Headquarters"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#phone" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ስልክ" : "Phone"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#email" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "ኢሜይል" : "Email"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#working-hours" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የሥራ ሰዓት" : "Working Hours"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#send-message" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "መልዕክት ይላኩ" : "Send Message"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
            <a href="#location-map" class="w-full flex items-center justify-between p-3.5 bg-[#f8fafc] hover:bg-blue-50 border border-slate-200/90 rounded-xl text-xs font-bold text-slate-800 hover:text-[#00158a] shadow-2xs transition group no-underline">
              <span class="group-hover:translate-x-0.5 transition-transform">${isAm ? "የካርታ አድራሻ" : "Location On Map"}</span>
              <span class="text-slate-500 group-hover:text-[#00158a] font-bold text-sm">↓</span>
            </a>
          </aside>

          <!-- RIGHT MAIN CONTENT AREA -->
          <div class="lg:col-span-9 space-y-12">
            
            <!-- 2-COLUMN: Left 4 Info Cards + Right Send Message Form (Figma Screenshot 2) -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              <!-- Left Column: 4 Info Cards -->
              <div class="lg:col-span-6 space-y-4">
                <!-- Card 1: Headquarters -->
                <div id="headquarters" class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs scroll-mt-24">
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#00158a] flex items-center justify-center text-lg shrink-0">
                      <i class="fa-solid fa-location-dot"></i>
                    </div>
                    <div>
                      <h3 class="text-sm font-bold text-slate-900 mb-1">
                        ${isAm ? "ዋናው መሥሪያ ቤት" : "Headquarters"}
                      </h3>
                      <p class="text-xs text-slate-600 leading-relaxed font-normal">
                        Shager City Building, 3rd Floor, B-No: 301<br />
                        Akaki Kality, Addis Ababa<br />
                        Ethiopia
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Card 2: Phone -->
                <div id="phone" class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs scroll-mt-24">
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#00158a] flex items-center justify-center text-lg shrink-0">
                      <i class="fa-solid fa-phone"></i>
                    </div>
                    <div>
                      <h3 class="text-sm font-bold text-slate-900 mb-1">
                        ${isAm ? "ስልክ" : "Phone"}
                      </h3>
                      <p class="text-xs text-slate-700 font-semibold space-y-1">
                        <a href="tel:+251980724573" class="block hover:text-[#00158a] transition no-underline text-slate-700">+251980724573</a>
                        <a href="tel:+251935986148" class="block hover:text-[#00158a] transition no-underline text-slate-700">+251935986148</a>
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Card 3: Email -->
                <div id="email" class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs scroll-mt-24">
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#00158a] flex items-center justify-center text-lg shrink-0">
                      <i class="fa-solid fa-envelope"></i>
                    </div>
                    <div>
                      <h3 class="text-sm font-bold text-slate-900 mb-1">
                        ${isAm ? "ኢሜይል" : "Email"}
                      </h3>
                      <p class="text-xs text-slate-700 font-medium space-y-1">
                        <a href="mailto:etef@etef.org.et" class="block hover:text-[#00158a] transition no-underline text-slate-700">etef@etef.org.et</a>
                        <a href="mailto:ethtransfed@gmail.com" class="block hover:text-[#00158a] transition no-underline text-slate-700">ethtransfed@gmail.com</a>
                      </p>
                    </div>
                  </div>
                </div>

                <!-- Card 4: Working Hours -->
                <div id="working-hours" class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs scroll-mt-24">
                  <div class="flex items-start gap-4">
                    <div class="w-10 h-10 rounded-xl bg-blue-50 text-[#00158a] flex items-center justify-center text-lg shrink-0">
                      <i class="fa-solid fa-clock"></i>
                    </div>
                    <div>
                      <h3 class="text-sm font-bold text-slate-900 mb-1">
                        ${isAm ? "የሥራ ሰዓት" : "Working Hours"}
                      </h3>
                      <div class="text-xs text-slate-600 space-y-1 leading-relaxed font-normal">
                        <p class="mb-0">Monday - Friday: 8:30 AM - 5:30 PM</p>
                        <p class="mb-0">Saturday : 8:30 AM - 12:00 PM</p>
                        <p class="text-slate-400">Sunday: Closed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Column: Send Message Form Card (Figma Screenshot 2) -->
              <div id="send-message" class="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs scroll-mt-24">
                <h3 class="text-lg font-bold text-slate-900 mb-1">
                  ${isAm ? "መልዕክት ይላኩልን" : "Send Message"}
                </h3>
                <p class="text-xs text-slate-500 mb-6 font-normal">
                  ${isAm 
                    ? "ከታች ያለውን ቅጽ ይሙሉ፣ ቡድናችን በ24 ሰዓታት ውስጥ ምላሽ ይሰጥዎታል።" 
                    : "Fill Out The Form Below And Our Team Will Get Back To You Within 24 Hours."}
                </p>

                <div id="contact-success-msg" class="hidden mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium">
                  ${isAm ? "መልዕክትዎ በተሳካ ሁኔታ ደርሶናል። በቅርቡ ምላሽ እንሰጣለን!" : "Your message has been sent successfully. We will reply promptly!"}
                </div>

                <form id="contact-form" class="space-y-4">
                  <!-- Row 1: Full Name & Phone -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="contact-name" class="block text-xs font-semibold text-slate-700 mb-1.5">
                        ${isAm ? "ሙሉ ስም" : "Full Name"}
                      </label>
                      <div class="relative">
                        <input 
                          type="text" 
                          id="contact-name" 
                          name="name" 
                          required 
                          placeholder="${isAm ? "ስምዎን ያስገቡ" : "Full Name"}"
                          class="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a]" 
                        />
                        <i class="fa-regular fa-user text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 text-xs"></i>
                      </div>
                    </div>
                    <div>
                      <label for="contact-phone" class="block text-xs font-semibold text-slate-700 mb-1.5">
                        ${isAm ? "ስልክ" : "Phone"}
                      </label>
                      <div class="relative">
                        <input 
                          type="tel" 
                          id="contact-phone" 
                          name="phone" 
                          required 
                          placeholder="${isAm ? "+251 9..." : "Phone"}"
                          class="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a]" 
                        />
                        <i class="fa-solid fa-phone text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 text-xs"></i>
                      </div>
                    </div>
                  </div>

                  <!-- Row 2: Email -->
                  <div>
                    <label for="contact-email" class="block text-xs font-semibold text-slate-700 mb-1.5">
                      ${isAm ? "ኢሜይል" : "Email"}
                    </label>
                    <div class="relative">
                      <input 
                        type="email" 
                        id="contact-email" 
                        name="email" 
                        required 
                        placeholder="${isAm ? "ኢሜይል ያስገቡ" : "Email"}"
                        class="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a]" 
                      />
                      <i class="fa-regular fa-envelope text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 text-xs"></i>
                    </div>
                  </div>

                  <!-- Row 3: Message -->
                  <div>
                    <label for="contact-message" class="block text-xs font-semibold text-slate-700 mb-1.5">
                      ${isAm ? "መልዕክት" : "Message"}
                    </label>
                    <div class="relative">
                      <textarea 
                        id="contact-message" 
                        name="message" 
                        rows="4" 
                        required 
                        placeholder="${isAm ? "መልዕክትዎን እዚህ ይጻፉ..." : "Message"}"
                        class="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-[#00158a] focus:ring-1 focus:ring-[#00158a]"
                      ></textarea>
                      <i class="fa-regular fa-comment-dots text-slate-400 absolute left-3 top-3 text-xs"></i>
                    </div>
                  </div>

                  <!-- Send Button (Figma Screenshot 2: Full width dark blue #00158a) -->
                  <button 
                    type="submit" 
                    id="contact-submit-btn" 
                    class="w-full py-3 rounded-lg font-bold text-xs sm:text-sm text-white bg-[#00158a] hover:bg-[#00116e] shadow-xs transition cursor-pointer border-none flex items-center justify-center gap-2"
                  >
                    <span>${isAm ? "ላክ" : "Send"}</span>
                  </button>
                </form>
              </div>
            </div>

            <!-- CONNECT WITH US SOCIAL STRIP (Figma Screenshot 3) -->
            <section class="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-blue-50 text-[#00158a] flex items-center justify-center text-sm font-bold">
                  <i class="fa-solid fa-comments"></i>
                </div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-800">
                  ${isAm ? "በማኅበራዊ ገጾቻችን ያግኙን" : "CONNECT WITH US"}
                </span>
              </div>
              <div class="flex items-center gap-4 text-slate-700 text-base">
                <a href="https://t.me" target="_blank" rel="noopener noreferrer" class="hover:text-[#00158a] transition" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="hover:text-[#00158a] transition" aria-label="X Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="hover:text-[#00158a] transition" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="hover:text-[#00158a] transition" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              </div>
            </section>

            <!-- LOCATION ON MAP (Figma Screenshot 3 & 4) -->
            <section id="location-map" class="scroll-mt-24 space-y-4">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-blue-50 text-[#00158a] flex items-center justify-center text-sm">
                  <i class="fa-solid fa-map-location-dot"></i>
                </div>
                <h3 class="text-base font-bold text-slate-900">
                  ${isAm ? "በካርታ ላይ ይመልከቱ" : "Location On Map"}
                </h3>
              </div>
              <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs h-80 sm:h-96 relative group">
                <iframe 
                  title="ETEF Headquarters Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15764.306067784384!2d38.7490!3d8.9300!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b850901e549bf%3A0xc3b98c69d80d2836!2sAkaki%20Kality%2C%20Addis%20Ababa%2C%20Ethiopia!5e0!3m2!1sen!2set!4v1710000000000!5m2!1sen!2set"
                  class="w-full h-full border-0"
                  allowfullscreen="" 
                  loading="lazy" 
                  referrerpolicy="no-referrer-when-downgrade"
                ></iframe>
                <!-- Open Button Floating Badge (Figma Screenshot 3) -->
                <a 
                  href="https://maps.google.com/?q=Akaki+Kality+Addis+Ababa" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  class="absolute top-5 left-8 bg-white/95 hover:bg-white text-slate-900 border border-slate-300 font-bold text-xs px-3.5 py-1.5 rounded-full shadow-md transition flex items-center gap-1.5 no-underline z-10"
                >
                  <i class="fa-solid fa-arrow-up-right-from-square text-[10px] text-[#00158a]"></i>
                  <span>${isAm ? "ካርታውን ክፈት" : "OPEN"}</span>
                </a>
              </div>
            </section>

            <!-- READY TO STRENGTHEN CTA BANNER (Figma Screenshot 4 & 5) -->
            <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-center sm:text-left">
                ${isAm ? "የትራንስፖርት ዘርፍዎን ለማጠናከር ዝግጁ ነዎት?" : "Ready To Strengthen<br class='hidden sm:block'/>Your Transport Sector?"}
              </h3>
              <a href="/signup" class="shrink-0 bg-[#00158a] hover:bg-[#00116e] text-white font-bold text-xs sm:text-sm px-7 py-3 rounded-md shadow-xs transition no-underline tracking-wide uppercase">
                ${isAm ? "አሁኑኑ ይቀላቀሉ" : "JOIN NOW"}
              </a>
            </section>

          </div>
        </div>
      </div>
    </main>

    ${renderFooter(lang)}
  `;
}

export default {
  title: {
    ENG: "Contact Us - Ethiopian Transport Employers Federation",
    "አማ": "ያግኙን - የኢትዮጵያ ትራንስፖርት አሠሪዎች ፌዴሬሽን",
  },
  markup: {
    ENG: renderContact("ENG"),
    "አማ": renderContact("አማ"),
  },
};
