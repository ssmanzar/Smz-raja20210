/* ============================================================
   RAJA PharmaCare ERP - Supabase settings
   Supabase Dashboard > Project Settings > API se copy karein:
     - Project URL
     - anon / public key   (service_role key YAHAN KABHI NA LIKHEIN)
   ============================================================ */
window.RAJA_CLOUD = {
    SUPABASE_URL: 'https://fmotkwewzndexezfxudt.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_oGlZChO2RO2l9rXzQ0uFFQ_n8zMOmJi',

    // Har username ki login-email is template se banti hai ({u} = username).
    // Gmail ka "+" address use karein: sab mails aap ki ek inbox mein, aur Supabase ko valid email milti hai.
    // Apni gmail yahan likhein (ssmanzar1 ki jagah):
    LOGIN_EMAIL_TEMPLATE: 'ssmanzar1+{u}@gmail.com',

    // true  = pehli dafa app ka maujooda demo data cloud mein upload ho jata hai
    // false = cloud bilkul khali shuru hoga (real data ke liye yeh rakhein)
    SEED_DEMO_DATA: true
};
