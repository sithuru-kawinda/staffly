/* ==========================================================
   i18n.js — English / Sinhala (සිංහල) language switcher
   The UI is written in English; when Sinhala is selected every
   rendered text node / placeholder / tooltip is translated from
   the dictionary below (anything not listed stays in English).
   ========================================================== */
(function () {
  const RF = window.RF, Store = RF.Store;

  const SI = {
    // ---- Navigation & shell
    'Dashboard': 'උපකරණ පුවරුව', 'Recruitment': 'බඳවා ගැනීම', 'Candidates': 'අපේක්ෂකයින්', 'Job Applications': 'රැකියා අයදුම්පත්',
    'Job Matching': 'රැකියා ගැලපීම', 'Interviews': 'සම්මුඛ පරීක්ෂණ', 'Jobs & Employers': 'රැකියා සහ නියුක්තිකයින්',
    'Job Vacancies': 'රැකියා ඇබෑර්තු', 'Employers': 'විදේශ නියුක්තිකයින්', 'Job Categories': 'රැකියා කාණ්ඩ', 'Processing': 'සැකසුම්',
    'Documents': 'ලේඛන', 'Medical': 'වෛද්‍ය පරීක්ෂණ', 'Visa Processing': 'වීසා සැකසුම', 'Deployments': 'පිටත්කිරීම්',
    'Operations': 'මෙහෙයුම්', 'Tasks & Follow-ups': 'කාර්ය සහ පසුවිපරම්', 'Payments': 'ගෙවීම්', 'Receipts': 'රිසිට්පත්',
    'Insights': 'විශ්ලේෂණ', 'Reports': 'වාර්තා', 'Administration': 'පරිපාලනය', 'Staff Management': 'කාර්ය මණ්ඩල කළමනාකරණය',
    'Roles & Permissions': 'භූමිකා සහ අවසර', 'Company Settings': 'සමාගම් සැකසුම්', 'Company settings': 'සමාගම් සැකසුම්',
    'Search anything…': 'ඕනෑම දෙයක් සොයන්න…', 'Notifications': 'දැනුම්දීම්', 'Mark all as read': 'සියල්ල කියවූ ලෙස සලකුණු කරන්න',
    'All caught up': 'සියල්ල අවසන්', 'No notifications.': 'දැනුම්දීම් නැත.', 'Help': 'උදව්', 'Getting started guide': 'ආරම්භක මාර්ගෝපදේශය',
    'Keyboard shortcuts': 'යතුරුපුවරු කෙටිමං', 'Contact support': 'සහාය අමතන්න', 'Reset demo data': 'ආදර්ශ දත්ත යළි පිහිටුවන්න',
    'Sign out': 'ඉවත් වන්න', 'Toggle dark mode': 'අඳුරු මාදිලිය මාරු කරන්න', 'Toggle navigation': 'සංචලනය මාරු කරන්න',
    'Reset demo data?': 'ආදර්ශ දත්ත යළි පිහිටුවන්නද?', 'Reset data': 'දත්ත යළි පිහිටුවන්න', 'Demo data restored': 'ආදර්ශ දත්ත යළි පිහිටවා ඇත',
    'Page not found': 'පිටුව හමු නොවීය', 'Back to dashboard': 'උපකරණ පුවරුවට ආපසු', 'Something went wrong': 'යම් දෝෂයක් සිදුවිය',
    'Go to page': 'පිටුවට යන්න', 'Pages': 'පිටු', 'Got it': 'තේරුණා', 'Close': 'වසන්න', 'Cancel': 'අවලංගු කරන්න', 'Confirm': 'තහවුරු කරන්න',
    'Close dialogs and menus': 'සංවාද සහ මෙනු වසන්න', 'Focus global search': 'සෙවුම වෙත යන්න', 'Open selected result': 'තෝරාගත් ප්‍රතිඵලය විවෘත කරන්න',
    'Move through search results': 'සෙවුම් ප්‍රතිඵල හරහා යන්න', 'Email': 'විද්‍යුත් තැපෑල', 'Hotline': 'ක්ෂණික ඇමතුම', 'Search…': 'සොයන්න…',
    'Search by name, ID, phone, NIC…': 'නම, අංකය, දුරකථනය, ජා.හැ.අ. මගින් සොයන්න…', 'Select…': 'තෝරන්න…',
    // ---- Greetings / generic
    'Good morning': 'සුභ උදෑසනක්', 'Good afternoon': 'සුභ සවසක්', 'Good evening': 'සුභ සන්ධ්‍යාවක්', 'Today': 'අද', 'Tomorrow': 'හෙට',
    'Yesterday': 'ඊයේ', 'Just now': 'මේ දැන්', 'View all': 'සියල්ල බලන්න', 'View': 'බලන්න', 'Edit': 'සංස්කරණය', 'Delete': 'මකන්න',
    'Save': 'සුරකින්න', 'Save changes': 'වෙනස්කම් සුරකින්න', 'Remove': 'ඉවත් කරන්න', 'Reset': 'යළි පිහිටුවන්න', 'Restore': 'නැවත ලබාදෙන්න',
    'Archive': 'ලේඛනාගාරගත කරන්න', 'Archived': 'ලේඛනාගාරගත', 'Actions': 'ක්‍රියා', 'Status': 'තත්ත්වය', 'Name': 'නම', 'Type': 'වර්ගය',
    'Date': 'දිනය', 'Time': 'වේලාව', 'Total': 'මුළු', 'Details': 'විස්තර', 'Overview': 'දළ විශ්ලේෂණය', 'Notes': 'සටහන්', 'Other': 'වෙනත්',
    'None': 'නැත', 'Never': 'කිසිදා නැත', 'Active': 'සක්‍රිය', 'Inactive': 'අක්‍රිය', 'Pending': 'පොරොත්තුවෙන්', 'Completed': 'සම්පූර්ණයි',
    'Approved': 'අනුමතයි', 'Rejected': 'ප්‍රතික්ෂේපිතයි', 'Cancelled': 'අවලංගුයි', 'Scheduled': 'සැලසුම්ගතයි', 'Draft': 'කෙටුම්පත', 'Open': 'විවෘත',
    'Closed': 'වසා ඇත', 'Paid': 'ගෙවා ඇත', 'Partial': 'අර්ධ', 'Overdue': 'කල් ඉකුත්', 'Done': 'අවසන්', 'To Do': 'කළ යුතු', 'In Progress': 'ක්‍රියාත්මක වෙමින්',
    'In progress': 'ක්‍රියාත්මක වෙමින්', 'High': 'ඉහළ', 'Medium': 'මධ්‍යම', 'Low': 'පහළ', 'Male': 'පිරිමි', 'Female': 'ගැහැණු', 'Verified': 'සත්‍යාපිතයි',
    'Expired': 'කල් ඉකුත්වී ඇත', 'Valid': 'වලංගුයි', 'Submitted': 'ඉදිරිපත් කර ඇත', 'Received': 'ලැබී ඇත', 'Selected': 'තෝරාගත්', 'Registered': 'ලියාපදිංචි',
    'Failed': 'අසාර්ථකයි', 'Fit': 'සුදුසුයි', 'Unfit': 'නුසුදුසුයි', 'Invited': 'ආරාධනා කර ඇත', 'Unassigned': 'පවරා නැත', 'Upcoming': 'ඉදිරියට',
    'Showing ': 'පෙන්වන්නේ ', 'Drop applications here': 'අයදුම්පත් මෙතැනට දමන්න', 'Cash': 'මුදල්', 'Card': 'කාඩ්පත', 'Bank Transfer': 'බැංකු මාරුව',
    'Online': 'මාර්ගගත', 'On-site': 'ස්ථානීය', 'Video Call': 'වීඩියෝ ඇමතුම', 'Walk-in': 'කෙලින්ම පැමිණි',
    // ---- Months / days
    'Jan': 'ජන', 'Feb': 'පෙබ', 'Mar': 'මාර්', 'Apr': 'අප්‍රේ', 'May': 'මැයි', 'Jun': 'ජූනි', 'Jul': 'ජූලි', 'Aug': 'අගෝ', 'Sep': 'සැප්', 'Oct': 'ඔක්', 'Nov': 'නොවැ', 'Dec': 'දෙසැ',
    'Mon': 'සඳු', 'Tue': 'අඟහ', 'Wed': 'බදා', 'Thu': 'බ්‍රහ', 'Fri': 'සිකු', 'Sat': 'සෙන', 'Sun': 'ඉරි',
    'January': 'ජනවාරි', 'April': 'අප්‍රේල්',
    // ---- Dashboard
    'Total Candidates': 'මුළු අපේක්ෂකයින්', 'Active Applications': 'සක්‍රිය අයදුම්පත්', 'Open Vacancies': 'විවෘත ඇබෑර්තු',
    'Documents Pending': 'පොරොත්තු ලේඛන', 'Pending Documents': 'පොරොත්තු ලේඛන', 'Successful Deployments': 'සාර්ථක පිටත්කිරීම්', 'Upcoming Interviews': 'ඉදිරි සම්මුඛ පරීක්ෂණ',
    'Recent activities': 'මෑත ක්‍රියාකාරකම්', 'Recent candidate registrations': 'මෑත අපේක්ෂක ලියාපදිංචි', 'Upcoming interviews': 'ඉදිරි සම්මුඛ පරීක්ෂණ',
    'Pending tasks': 'පොරොත්තු කාර්ය', 'Applications by stage': 'අදියර අනුව අයදුම්පත්', 'Applications by status': 'තත්ත්වය අනුව අයදුම්පත්',
    'Candidates by country': 'රට අනුව අපේක්ෂකයින්', 'Monthly deployments': 'මාසික පිටත්කිරීම්', 'Registrations over time': 'කාලයත් සමග ලියාපදිංචි',
    'Registrations by month': 'මාසය අනුව ලියාපදිංචි', 'Staff performance': 'කාර්ය මණ්ඩල කාර්ය සාධනය', 'Staff Performance': 'කාර්ය මණ්ඩල කාර්ය සාධනය',
    'Upcoming departures': 'ඉදිරි පිටත්වීම්', 'Due today': 'අද නියමිත', 'Due in next 7 days': 'ඉදිරි දින 7 තුළ නියමිත', 'Upcoming (next 7 days)': 'ඉදිරි (දින 7)',
    'Active in pipeline': 'ක්‍රියාවලියේ සක්‍රිය', 'Travelling this month': 'මෙම මාසයේ ගමන් කරන', 'Closing within 10 days': 'දින 10 තුළ වසන',
    // ---- Candidates
    'Register candidate': 'අපේක්ෂකයා ලියාපදිංචි කරන්න', 'Register candidates': 'අපේක්ෂකයින් ලියාපදිංචි කරන්න', 'Register new candidate': 'නව අපේක්ෂකයෙකු ලියාපදිංචි කරන්න',
    'Candidate Registration': 'අපේක්ෂක ලියාපදිංචිය', 'Candidate ID': 'අපේක්ෂක අංකය', 'Candidate': 'අපේක්ෂකයා', 'Candidate source': 'අපේක්ෂක මූලාශ්‍රය', 'Candidate Source': 'අපේක්ෂක මූලාශ්‍රය',
    'Personal Information': 'පුද්ගලික තොරතුරු', 'Personal details': 'පුද්ගලික විස්තර', 'Passport Information': 'ගමන්බලපත්‍ර තොරතුරු', 'Professional Information': 'වෘත්තීය තොරතුරු',
    'Administrative Information': 'පරිපාලන තොරතුරු', 'Full Name': 'සම්පූර්ණ නම', 'Full name': 'සම්පූර්ණ නම', 'Date of Birth': 'උපන් දිනය', 'Date of birth': 'උපන් දිනය',
    'Gender': 'ස්ත්‍රී/පුරුෂ භාවය', 'NIC': 'ජා.හැ.අ.', 'NIC Number': 'ජාතික හැඳුනුම්පත් අංකය', 'Phone': 'දුරකථනය', 'WhatsApp': 'වට්සැප්', 'Address': 'ලිපිනය', 'City': 'නගරය',
    'Passport': 'ගමන්බලපත්‍රය', 'Passport Number': 'ගමන්බලපත්‍ර අංකය', 'Passport no.': 'ගමන්බලපත්‍ර අංකය', 'Passport details': 'ගමන්බලපත්‍ර විස්තර', 'Issue Date': 'නිකුත් කළ දිනය',
    'Issue date': 'නිකුත් කළ දිනය', 'Expiry Date': 'කල් ඉකුත්වන දිනය', 'Expiry date': 'කල් ඉකුත්වන දිනය', 'Expiry': 'කල් ඉකුත්වීම', 'Profession': 'වෘත්තිය', 'Category': 'කාණ්ඩය',
    'Experience': 'අත්දැකීම්', 'Education': 'අධ්‍යාපනය', 'Skills': 'කුසලතා', 'Languages': 'භාෂා', 'Qualifications': 'සුදුසුකම්', 'Work Experience': 'සේවා පළපුරුද්ද',
    'Skills & experience': 'කුසලතා සහ අත්දැකීම්', 'Preferred Country': 'කැමති රට', 'Preferred country': 'කැමති රට', 'Country Preference': 'රට කැමැත්ත', 'Preferred Job Category': 'කැමති රැකියා කාණ්ඩය',
    'Expected Salary (USD / month)': 'අපේක්ෂිත වැටුප (USD / මාසය)', 'Expected salary': 'අපේක්ෂිත වැටුප', 'Registration Date': 'ලියාපදිංචි දිනය', 'Assigned Officer': 'පැවරූ නිලධාරියා',
    'Recruitment officer': 'බඳවා ගැනීමේ නිලධාරියා', 'Source': 'මූලාශ්‍රය', 'Back to candidates': 'අපේක්ෂකයින් වෙත ආපසු', 'View all candidates': 'සියලු අපේක්ෂකයින් බලන්න',
    'Delete candidate': 'අපේක්ෂකයා මකන්න', 'Archive candidate?': 'අපේක්ෂකයා ලේඛනාගාරගත කරන්නද?', 'Restore candidate?': 'අපේක්ෂකයා නැවත ලබාදෙන්නද?', 'Candidate registered': 'අපේක්ෂකයා ලියාපදිංචි කරන ලදී',
    'Candidate updated': 'අපේක්ෂකයා යාවත්කාලීන කරන ලදී', 'Candidate archived': 'අපේක්ෂකයා ලේඛනාගාරගත කරන ලදී', 'Candidate deleted': 'අපේක්ෂකයා මකා දමන ලදී', 'Candidate restored': 'අපේක්ෂකයා නැවත ලබාදෙන ලදී',
    'No candidates yet': 'තවම අපේක්ෂකයින් නැත', 'Register your first candidate to get started.': 'ආරම්භ කිරීමට ඔබේ පළමු අපේක්ෂකයා ලියාපදිංචි කරන්න.',
    'Register, search and manage every candidate in your database.': 'ඔබේ දත්ත ගබඩාවේ සියලු අපේක්ෂකයින් ලියාපදිංචි කරන්න, සොයන්න සහ කළමනාකරණය කරන්න.',
    'Medical status': 'වෛද්‍ය තත්ත්වය', 'Visa status': 'වීසා තත්ත්වය', 'Application Status': 'අයදුම්පත් තත්ත්වය', 'Internal notes': 'අභ්‍යන්තර සටහන්', 'Note added': 'සටහන එක් කරන ලදී',
    // ---- Applications / pipeline
    'Application': 'අයදුම්පත', 'Applications': 'අයදුම්පත්', 'Create application': 'අයදුම්පත සාදන්න', 'New job application': 'නව රැකියා අයදුම්පත', 'Kanban board': 'කන්බන් පුවරුව',
    'Applied': 'අයදුම් කළා', 'Applied on': 'අයදුම් කළ දිනය', 'Stage': 'අදියර', 'Withdraw': 'ඉවත් කරගන්න', 'Withdraw application?': 'අයදුම්පත ඉවත් කරගන්නද?', 'Ready for Deployment': 'පිටත්වීමට සූදානම්',
    'Submitted to Employer': 'නියුක්තිකයාට ඉදිරිපත් කළා', 'Under Verification': 'සත්‍යාපනය යටතේ', 'Application created': 'අයදුම්පත සාදන ලදී', 'Update status': 'තත්ත්වය යාවත්කාලීන කරන්න',
    'Selection rate': 'තේරීම් අනුපාතය', 'Selections': 'තේරීම්', 'Conversion': 'පරිවර්තනය', 'Match': 'ගැලපීම', 'Score breakdown': 'ලකුණු විස්තරය', 'Pipeline': 'ක්‍රියාවලිය',
    // ---- Interviews
    'Interview': 'සම්මුඛ පරීක්ෂණය', 'Schedule interview': 'සම්මුඛ පරීක්ෂණයක් සැලසුම් කරන්න', 'Reschedule interview': 'සම්මුඛ පරීක්ෂණය නැවත සැලසුම් කරන්න', 'Cancel interview': 'සම්මුඛ පරීක්ෂණය අවලංගු කරන්න',
    'Cancel interview?': 'සම්මුඛ පරීක්ෂණය අවලංගු කරන්නද?', 'Interview details': 'සම්මුඛ පරීක්ෂණ විස්තර', 'Interview history': 'සම්මුඛ පරීක්ෂණ ඉතිහාසය', 'Interviewer': 'සම්මුඛ පරීක්ෂකයා',
    'Record interview result': 'සම්මුඛ පරීක්ෂණ ප්‍රතිඵලය සටහන් කරන්න', 'Result': 'ප්‍රතිඵලය', 'Save result': 'ප්‍රතිඵලය සුරකින්න', 'Feedback': 'ප්‍රතිචාර', 'Employer feedback': 'නියුක්තිකයාගේ ප්‍රතිචාර',
    'Interview scheduled': 'සම්මුඛ පරීක්ෂණය සැලසුම් කරන ලදී', 'Interview cancelled': 'සම්මුඛ පරීක්ෂණය අවලංගු කරන ලදී', 'Interview rescheduled': 'සම්මුඛ පරීක්ෂණය නැවත සැලසුම් කරන ලදී',
    'No interviews': 'සම්මුඛ පරීක්ෂණ නැත', 'No interviews scheduled': 'සම්මුඛ පරීක්ෂණ සැලසුම් කර නැත', 'No interviews on this day.': 'මෙම දිනයේ සම්මුඛ පරීක්ෂණ නැත.', 'Mode': 'ක්‍රමය', 'Location': 'ස්ථානය',
    // ---- Vacancies / employers
    'Vacancies': 'ඇබෑර්තු', 'Vacancy': 'ඇබෑර්තුව', 'Job Vacancy': 'රැකියා ඇබෑර්තුව', 'Add job vacancy': 'රැකියා ඇබෑර්තුවක් එක් කරන්න', 'Publish vacancy': 'ඇබෑර්තුව පළ කරන්න',
    'Vacancy details': 'ඇබෑර්තු විස්තර', 'Vacancy published': 'ඇබෑර්තුව පළ කරන ලදී', 'Vacancy updated': 'ඇබෑර්තුව යාවත්කාලීන කරන ලදී', 'Vacancy deleted': 'ඇබෑර්තුව මකා දමන ලදී', 'Delete vacancy?': 'ඇබෑර්තුව මකන්නද?',
    'Job title': 'රැකියා තනතුර', 'Job position': 'රැකියා තනතුර', 'Job details': 'රැකියා විස්තර', 'Positions': 'තනතුරු', 'Available positions': 'ඇති තනතුරු', 'Open positions': 'විවෘත තනතුරු', 'Total positions': 'මුළු තනතුරු',
    'Salary': 'වැටුප', 'Salary offered': 'පිරිනමන වැටුප', 'Monthly salary': 'මාසික වැටුප', 'Deadline': 'අවසාන දිනය', 'Application deadline': 'අයදුම් කිරීමේ අවසාන දිනය', 'Requirements': 'අවශ්‍යතා',
    'Required experience': 'අවශ්‍ය අත්දැකීම්', 'Language requirements': 'භාෂා අවශ්‍යතා', 'Description': 'විස්තරය', 'Posted': 'පළ කළ දිනය', 'Destination': 'ගමනාන්තය', 'Destinations': 'ගමනාන්ත', 'Country': 'රට',
    'Employer': 'නියුක්තිකයා', 'Employer ID': 'නියුක්තික අංකය', 'Add employer': 'නියුක්තිකයෙකු එක් කරන්න', 'Employer added': 'නියුක්තිකයා එක් කරන ලදී', 'Employer updated': 'නියුක්තිකයා යාවත්කාලීන කරන ලදී',
    'Employer deleted': 'නියුක්තිකයා මකා දමන ලදී', 'Delete employer?': 'නියුක්තිකයා මකන්නද?', 'Back to employers': 'නියුක්තිකයින් වෙත ආපසු', 'Back to vacancies': 'ඇබෑර්තු වෙත ආපසු', 'No employers yet': 'තවම නියුක්තිකයින් නැත',
    'Industry': 'කර්මාන්තය', 'Contacts': 'සම්බන්ධතා', 'Contact name': 'සම්බන්ධ වන්නාගේ නම', 'Contact email': 'සම්බන්ධතා විද්‍යුත් තැපෑල', 'Add contact': 'සම්බන්ධතාවයක් එක් කරන්න', 'Primary contact': 'ප්‍රධාන සම්බන්ධතාව',
    'Company': 'සමාගම', 'Company details': 'සමාගම් විස්තර', 'Company information': 'සමාගම් තොරතුරු', 'Company name': 'සමාගමේ නම', 'Company profile': 'සමාගම් පැතිකඩ', 'Partner since': 'හවුල්කරුවෙකු වූ දිනය',
    'Website': 'වෙබ් අඩවිය', 'Category added': 'කාණ්ඩය එක් කරන ලදී', 'Category name': 'කාණ්ඩයේ නම', 'Add category': 'කාණ්ඩයක් එක් කරන්න', 'Add job category': 'රැකියා කාණ්ඩයක් එක් කරන්න', 'Edit category': 'කාණ්ඩය සංස්කරණය',
    'Classify vacancies and candidate professions.': 'ඇබෑර්තු සහ අපේක්ෂක වෘත්තීන් වර්ග කරන්න.', 'Demand from employers — publish, track and match candidates.': 'නියුක්තිකයින්ගේ ඉල්ලුම — පළ කරන්න, අනුගමනය කරන්න සහ අපේක්ෂකයින් ගළපන්න.',
    // ---- Processing
    'Document': 'ලේඛනය', 'Document type': 'ලේඛන වර්ගය', 'Add document': 'ලේඛනයක් එක් කරන්න', 'Document added — awaiting verification': 'ලේඛනය එක් කරන ලදී — සත්‍යාපනය බලාපොරොත්තුවෙන්', 'Document deleted': 'ලේඛනය මකා දමන ලදී',
    'Delete document?': 'ලේඛනය මකන්නද?', 'File name': 'ගොනුවේ නම', 'Upload date': 'උඩුගත කළ දිනය', 'Uploaded': 'උඩුගත කළා', 'Verification': 'සත්‍යාපනය', 'Pending verification': 'සත්‍යාපනය පොරොත්තුවෙන්', 'Total documents': 'මුළු ලේඛන',
    'VERIFIED': 'සත්‍යාපිතයි', 'PENDING': 'පොරොත්තුවෙන්', 'REJECTED': 'ප්‍රතික්ෂේපිතයි', 'EXPIRED': 'කල් ඉකුත්වී ඇත', 'No documents': 'ලේඛන නැත', 'Remarks': 'සටහන්',
    'Medical record saved': 'වෛද්‍ය වාර්තාව සුරකින ලදී', 'Add medical appointment': 'වෛද්‍ය හමුවීමක් එක් කරන්න', 'Medical provider': 'වෛද්‍ය සේවා සපයන්නා', 'Provider': 'සේවා සපයන්නා', 'Appointment': 'හමුවීම',
    'Appointment date': 'හමුවීමේ දිනය', 'Add appointment': 'හමුවීමක් එක් කරන්න', 'Medically fit': 'වෛද්‍යමය වශයෙන් සුදුසුයි', 'Re-test': 'නැවත පරීක්ෂා කිරීම', 'Update medical record': 'වෛද්‍ය වාර්තාව යාවත්කාලීන කරන්න', 'No medical records': 'වෛද්‍ය වාර්තා නැත',
    'Visa': 'වීසා', 'Visa type': 'වීසා වර්ගය', 'Visa category': 'වීසා කාණ්ඩය', 'Add visa record': 'වීසා වාර්තාවක් එක් කරන්න', 'Add visa application': 'වීසා අයදුම්පතක් එක් කරන්න', 'Visa record saved': 'වීසා වාර්තාව සුරකින ලදී',
    'Update visa record': 'වීසා වාර්තාව යාවත්කාලීන කරන්න', 'Submission date': 'ඉදිරිපත් කළ දිනය', 'Approval date': 'අනුමත කළ දිනය', 'Stamped': 'මුද්‍රා තබා ඇත', 'No visa records': 'වීසා වාර්තා නැත', 'Total visa files': 'මුළු වීසා ගොනු',
    'Deployment': 'පිටත්කිරීම', 'Add deployment': 'පිටත්කිරීමක් එක් කරන්න', 'Update deployment': 'පිටත්කිරීම යාවත්කාලීන කරන්න', 'Deployment saved': 'පිටත්කිරීම සුරකින ලදී', 'Deployment status': 'පිටත්කිරීමේ තත්ත්වය',
    'Deployment history': 'පිටත්කිරීම් ඉතිහාසය', 'Travel date': 'ගමන් දිනය', 'Flight': 'ගුවන් ගමන', 'Flight reference': 'ගුවන් ගමන් යොමුව', 'Flight ref.': 'ගුවන් ගමන් යොමුව', 'Departed': 'පිටත් විය', 'Arrived': 'ළඟා විය',
    'Ticketed': 'ටිකට් නිකුත් කළා', 'Ticket Pending': 'ටිකට් පොරොත්තුවෙන්', 'Deployed': 'පිටත් කළා', 'Total deployments': 'මුළු පිටත්කිරීම්', 'No deployments yet': 'තවම පිටත්කිරීම් නැත', 'No upcoming departures': 'ඉදිරි පිටත්වීම් නැත',
    // ---- Tasks
    'Task': 'කාර්යය', 'Create task': 'කාර්යයක් සාදන්න', 'New task': 'නව කාර්යයක්', 'Edit task': 'කාර්යය සංස්කරණය', 'Task title': 'කාර්යයේ මාතෘකාව', 'Due date': 'නියමිත දිනය', 'Priority': 'ප්‍රමුඛතාව', 'Assigned to': 'පවරා ඇත්තේ',
    'Assignee': 'භාර නිලධාරියා', 'Mark done': 'අවසන් ලෙස සලකුණු කරන්න', 'Reopen': 'නැවත විවෘත කරන්න', 'Task created': 'කාර්යය සාදන ලදී', 'Task updated': 'කාර්යය යාවත්කාලීන කරන ලදී', 'Task deleted': 'කාර්යය මකා දමන ලදී',
    'Task completed ✓': 'කාර්යය අවසන් ✓', 'Task reopened': 'කාර්යය නැවත විවෘත කරන ලදී', 'Delete task?': 'කාර්යය මකන්නද?', 'No tasks': 'කාර්ය නැත', 'Nothing overdue': 'කල් ඉකුත් දේ නැත', 'Tasks open': 'විවෘත කාර්ය',
    'Great work — you are all caught up.': 'විශිෂ්ටයි — සියල්ල අවසන්.', 'Related candidate': 'අදාළ අපේක්ෂකයා', 'Related application': 'අදාළ අයදුම්පත',
    // ---- Finance
    'Payment': 'ගෙවීම', 'Record payment': 'ගෙවීමක් සටහන් කරන්න', 'Edit payment': 'ගෙවීම සංස්කරණය', 'Payment saved': 'ගෙවීම සුරකින ලදී', 'Payment deleted': 'ගෙවීම මකා දමන ලදී', 'Delete payment?': 'ගෙවීම මකන්නද?',
    'Payment type': 'ගෙවීම් වර්ගය', 'Amount': 'මුදල', 'Amount (LKR)': 'මුදල (රු.)', 'Method': 'ක්‍රමය', 'Receipt': 'රිසිට්පත', 'Receipt no.': 'රිසිට්පත් අංකය', 'Receipt preview': 'රිසිට්පත් පෙරදසුන',
    'Receipt downloaded': 'රිසිට්පත බාගත කරන ලදී', 'Receipts issued': 'නිකුත් කළ රිසිට්පත්', 'Latest receipt': 'අවසන් රිසිට්පත', 'Received from': 'ලැබුණේ', 'Authorised signature': 'බලයලත් අත්සන', 'RECEIPT': 'රිසිට්පත',
    'PAID': 'ගෙවා ඇත', 'Registration Fee': 'ලියාපදිංචි ගාස්තුව', 'Medical Fee': 'වෛද්‍ය ගාස්තුව', 'Visa Processing Fee': 'වීසා සැකසුම් ගාස්තුව', 'Training Fee': 'පුහුණු ගාස්තුව', 'Service Charge': 'සේවා ගාස්තුව',
    'Collected': 'එකතු කළා', 'Collected this month': 'මෙම මාසයේ එකතු කළ', 'Total received': 'මුළු ලැබීම්', 'Total payments received': 'ලැබුණු මුළු ගෙවීම්', 'Pending payments': 'පොරොත්තු ගෙවීම්', 'Avg. payment': 'සාමාන්‍ය ගෙවීම', 'Total value': 'මුළු වටිනාකම',
    'No payments yet': 'තවම ගෙවීම් නැත', 'No receipts yet': 'තවම රිසිට්පත් නැත', 'Record the first payment.': 'පළමු ගෙවීම සටහන් කරන්න.', 'Reference': 'යොමුව', 'Reference no.': 'යොමු අංකය',
    // ---- Reports
    'Reports & Analytics': 'වාර්තා සහ විශ්ලේෂණ', 'Report': 'වාර්තාව', 'Last 30 days': 'පසුගිය දින 30', 'Last 90 days': 'පසුගිය දින 90', 'Last 6 months': 'පසුගිය මාස 6', 'Last 12 months': 'පසුගිය මාස 12', 'All time': 'සියලු කාලය', 'Custom range': 'අභිරුචි කාල පරාසය',
    'Revenue by type': 'වර්ගය අනුව ආදායම', 'Collections by month': 'මාසය අනුව එකතුව', 'Country-wise Recruitment': 'රට අනුව බඳවා ගැනීම', 'Recruitment by country': 'රට අනුව බඳවා ගැනීම', 'Deployments by destination': 'ගමනාන්තය අනුව පිටත්කිරීම්',
    'No data': 'දත්ත නැත', 'No data for this period': 'මෙම කාලය සඳහා දත්ත නැත', 'Top performer': 'ඉහළම කාර්ය සාධකය', 'Busiest destination': 'කාර්යබහුලම ගමනාන්තය', 'Top source': 'ප්‍රධාන මූලාශ්‍රය',
    // ---- Staff / admin
    'Staff': 'කාර්ය මණ්ඩලය', 'Staff member': 'කාර්ය මණ්ඩල සාමාජික', 'Invite staff': 'කාර්ය මණ්ඩලයට ආරාධනා කරන්න', 'Invite staff member': 'කාර්ය මණ්ඩල සාමාජිකයෙකුට ආරාධනා කරන්න', 'Send invitation': 'ආරාධනය යවන්න',
    'Role': 'භූමිකාව', 'Last active': 'අවසන් ක්‍රියාකාරීත්වය', 'Account': 'ගිණුම', 'Account status': 'ගිණුම් තත්ත්වය', 'Joined': 'එක්වූ දිනය', 'Activate': 'සක්‍රිය කරන්න', 'Deactivate': 'අක්‍රිය කරන්න', 'Work email': 'වැඩ විද්‍යුත් තැපෑල',
    'Permission matrix': 'අවසර න්‍යාසය', 'Module': 'මොඩියුලය', 'Full': 'සම්පූර්ණ', 'Owner': 'හිමිකරු', 'Admin': 'පරිපාලක', 'Officer': 'නිලධාරියා', 'Assigned candidates': 'පවරා ඇති අපේක්ෂකයින්', 'Assigned work': 'පවරා ඇති වැඩ',
    'Activity history': 'ක්‍රියාකාරකම් ඉතිහාසය', 'Activity timeline': 'ක්‍රියාකාරකම් කාලරේඛාව', 'Back to staff': 'කාර්ය මණ්ඩලය වෙත ආපසු', 'Staff member updated': 'කාර්ය මණ්ඩල සාමාජික යාවත්කාලීන කරන ලදී', 'Staff member removed': 'කාර්ය මණ්ඩල සාමාජික ඉවත් කරන ලදී',
    'Reset permissions?': 'අවසර යළි පිහිටුවන්නද?', 'Permissions reset': 'අවසර යළි පිහිටුවන ලදී', 'Remove staff member?': 'කාර්ය මණ්ඩල සාමාජිකයා ඉවත් කරන්නද?', 'Deactivate account?': 'ගිණුම අක්‍රිය කරන්නද?',
    'Appearance': 'පෙනුම', 'Demo data': 'ආදර්ශ දත්ත', 'Preferences': 'මනාපයන්', 'Currency': 'මුදල් ඒකකය', 'Default currency': 'පෙරනිමි මුදල් ඒකකය', 'Timezone': 'වේලා කලාපය', 'Financial year starts': 'මූල්‍ය වර්ෂය ආරම්භය',
    'Receipt number prefix': 'රිසිට්පත් අංක උපසර්ගය', 'SLBFE licence no.': 'ශ්‍රී ලංකා විදේශ සේවා නියුක්ති කාර්යාංශ බලපත්‍ර අංකය', 'Business registration no.': 'ව්‍යාපාර ලියාපදිංචි අංකය', 'Save settings': 'සැකසුම් සුරකින්න', 'Settings saved': 'සැකසුම් සුරකින ලදී',
    'Your company profile and preferences.': 'ඔබේ සමාගම් පැතිකඩ සහ මනාපයන්.', 'Switch between light and dark interface themes.': 'ආලෝක සහ අඳුරු තේමා අතර මාරු වන්න.', 'Discard changes': 'වෙනස්කම් ඉවතලන්න', 'Are you sure?': 'ඔබට විශ්වාසද?',
    // ---- Empty states / misc
    'Nothing here yet': 'මෙහි තවම කිසිවක් නැත', 'No matching results': 'ගැලපෙන ප්‍රතිඵල නැත', 'Try adjusting your search or filters.': 'ඔබේ සෙවුම හෝ පෙරහන් වෙනස් කර බලන්න.', 'No upcoming tasks': 'ඉදිරි කාර්ය නැත', 'No upcoming interviews': 'ඉදිරි සම්මුඛ පරීක්ෂණ නැත',
    'No open vacancies': 'විවෘත ඇබෑර්තු නැත', 'No vacancies yet': 'තවම ඇබෑර්තු නැත', 'No applications': 'අයදුම්පත් නැත', 'No suitable candidates': 'සුදුසු අපේක්ෂකයින් නැත', 'No recorded activity': 'වාර්තාගත ක්‍රියාකාරකම් නැත',
    'Name of the employer representative': 'නියුක්තික නියෝජිතයාගේ නම', 'Separate skills with commas': 'කුසලතා කොමාවෙන් වෙන් කරන්න', 'Separate languages with commas': 'භාෂා කොමාවෙන් වෙන් කරන්න',
    'Enter a valid email address': 'වලංගු විද්‍යුත් තැපැල් ලිපිනයක් ඇතුළත් කරන්න', 'Enter a valid Sri Lankan mobile number (e.g. 077 123 4567)': 'වලංගු ශ්‍රී ලාංකික ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 077 123 4567)',
    'NIC must be 9 digits + V/X, or 12 digits': 'ජා.හැ.අ. අංකය ඉලක්කම් 9 + V/X හෝ ඉලක්කම් 12 විය යුතුය', 'Candidate must be at least 18 years old': 'අපේක්ෂකයා අවම වශයෙන් වයස අවුරුදු 18ක් විය යුතුය',
    'A candidate with this NIC already exists': 'මෙම ජා.හැ.අ. අංකය සහිත අපේක්ෂකයෙකු දැනටමත් සිටී', 'This category already exists': 'මෙම කාණ්ඩය දැනටමත් පවතී'
  };

  const KEYS = Object.keys(SI).filter(k => k.length >= 4).sort((a, b) => b.length - a.length);
  const done = new WeakMap();
  const lang = () => Store.get('lang', 'en');

  function tr(s) {
    if (SI[s]) return SI[s];
    // partial: dictionary phrase at the start/end of a longer dynamic string ("Good morning, Dilani", "12 Candidates")
    for (const k of KEYS) {
      if (s.length > k.length && s.startsWith(k) && /^[\s,.:·—–(\-]/.test(s.charAt(k.length))) return SI[k] + s.slice(k.length);
      if (s.length > k.length && s.endsWith(k) && /[\s·—–)]$/.test(s.slice(0, s.length - k.length))) return s.slice(0, s.length - k.length) + SI[k];
    }
    return null;
  }

  const ATTRS = ['placeholder', 'title', 'aria-label', 'data-label'];
  function apply(root) {
    if (lang() !== 'si' || !root) return;
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = root;
    do {
      if (n.nodeType === 3) text(n);
      else if (n.nodeType === 1) {
        if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) continue;
        for (const a of ATTRS) { const v = n.getAttribute(a); if (v) { const t = tr(v.trim()); if (t) n.setAttribute(a, t); } }
      }
    } while ((n = walker.nextNode()));
  }
  function text(node) {
    const v = node.nodeValue, p = node.parentNode;
    if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return;
    if (done.get(node) === v) return;
    const trimmed = v.trim(); if (!trimmed) return;
    const t = tr(trimmed); if (!t) return;
    const out = v.replace(trimmed, t);
    done.set(node, out); node.nodeValue = out;
  }

  const observer = new MutationObserver(muts => {
    observer.disconnect();
    muts.forEach(m => {
      if (m.type === 'characterData') text(m.target);
      else m.addedNodes.forEach(apply);
    });
    if (lang() === 'si') { const t = tr(document.title.replace(/ · Staffly$/, '')); if (t) document.title = t + ' · Staffly'; }
    observe();
  });
  const observe = () => observer.observe(document.body, { childList: true, subtree: true, characterData: true });

  RF.lang = lang;
  RF.setLang = l => {
    Store.set('lang', l);
    document.documentElement.lang = l;
    RF.renderSidebar(); RF.renderTopbar(); RF.render();
  };
  RF.act('lang.toggle', () => RF.setLang(lang() === 'si' ? 'en' : 'si'));

  document.documentElement.lang = lang();
  observe();
})();
