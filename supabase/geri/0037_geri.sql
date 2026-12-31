-- 0037 öncesine dönüş: yalnız takım adı izni kaldırılır. Uyku sütunu geri çevrilmez, çünkü çevirmek kayıtları yuvarlar.
revoke update (team_name) on public.profiles from authenticated;
