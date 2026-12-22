# RAJA PharmaCare ERP - Supabase Setup (ek baar, ~15 minute)

## 1) Supabase project banayein
1. https://supabase.com par login karein > **New project** (region: Singapore ya Mumbai Pakistan ke qareeb hai).
2. **Authentication > Providers > Email**: "Confirm email" **OFF** karein (users ko username se login karwana hai).
3. **SQL Editor > New query**: `supabase-schema.sql` ka poora content paste karke **RUN**.

## 2) Pehla Super Admin
1. **Authentication > Users > Add user > Create new user**
   Email: `ssmanzar1+admin@gmail.com`, apna mazboot password, **Auto Confirm User** ON.
2. SQL Editor mein yeh run karein:
```sql
insert into public.profiles (id, username, name, email, role, dept, status, perms)
select id, 'admin', 'Admin User', 'admin@pharmacare.com', 'Super Admin', 'Management', 'Active', '{}'::jsonb
  from auth.users where email = 'ssmanzar1+admin@gmail.com';
```

## 3) Software ko connect karein
`supabase-config.js` kholein, **Project Settings > API** se yeh 2 cheezein paste karein:
- `SUPABASE_URL`  (Project URL)
- `SUPABASE_ANON_KEY`  (anon public key)  -- **service_role key kabhi mat daalein**

`SEED_DEMO_DATA`: `true` = maujooda demo data pehli dafa cloud mein chala jayega. Real data ke liye `false` karein (cloud khali shuru hoga).
> Agar pehle `true` ke saath chala chuke hain aur ab saaf data chahiye: SQL Editor mein `delete from public.app_data;` run karein, `SEED_DEMO_DATA:false` karein, phir page reload.

## 4) Live karna (4 laptops ke liye)
Poora folder kisi bhi static hosting par daal dein (sab se aasan: **Netlify Drop** ya **Vercel** ya **Cloudflare Pages**; sirf folder upload). Chaaron laptops par wohi link kholein.
Login: `admin` + apka password + role `Super Admin`. Baqi users **Administration > Users** se banayein (password reset bhi wahin se).

## Kaise kaam karta hai
- Har Add / Edit / Delete ke ~1 second baad data Supabase mein save (neeche-left mein badge: Synced / Saving / Offline).
- Doosre laptop par Realtime se foran nazar aata hai; refresh/logout ke baad bhi data cloud se wapas aata hai.
- Internet band ho to badge "Offline" dikhata hai aur wapas aane par save retry hota hai. **Offline ke dauran page band na karein.**

## Zaroori limitations (sach baat)
1. **Rights sirf screen par enforce hote hain.** Database level par har active user ko saara data read/write ka access hai (technical user API se). Staff pe bharosa ho to theek; warna per-module RLS alag se lagani hogi.
2. **Last-write-wins:** agar 2 laptops ek hi second mein *ek hi table* edit karein to aakhri save jeetta hai. Realtime ki wajah se aam kaam mein masla nahi aata.
3. HR/Purchase/Production/Customers tables ka data HTML snapshot ke taur par save hota hai (JSON records nahi), is liye Supabase table editor mein woh padhne layak rows nahi dikhte. Proper per-record tables ek alag, bara kaam hai.
4. Dashboard ke kuch fixed numbers/charts (static demo values) data se nahi bante - woh pehle jaise hain.
