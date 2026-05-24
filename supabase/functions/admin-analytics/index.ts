import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify the calling user
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return json({ error: "Unauthorized" }, 401);

    // Service-role client for all admin queries
    const admin = createClient(supabaseUrl, serviceKey);

    // Verify admin role
    const { data: roleData } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) return json({ error: "Forbidden: Admin only" }, 403);

    // Parse action from body
    let action = "dashboard";
    let body: any = {};
    try {
      body = await req.json();
      if (body?.action) action = body.action;
    } catch { /* no body */ }

    if (action === "users")          return await handleUsers(admin);
    if (action === "predictions")    return await handlePredictions(admin);
    if (action === "health_profiles") return await handleHealthProfiles(admin);
    if (action === "delete_user")    return await handleDeleteUser(admin, body.user_id, user);
    if (action === "weekly_trend")   return await handleWeeklyTrend(admin);

    return await handleDashboard(admin);
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});

// ─── BUG FIX 2: Read from auth.users + user_profiles (NOT old profiles table) ───
async function handleUsers(admin: any) {
  // Get all auth users via admin API
  const { data: authData, error: authErr } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (authErr) throw authErr;

  const authUsers = authData?.users || [];
  const userIds = authUsers.map((u: any) => u.id);

  // Roles
  const { data: roles } = await admin
    .from("user_roles")
    .select("user_id, role")
    .in("user_id", userIds);

  // Predictions (count + high risk count per user)
  const { data: preds } = await admin
    .from("prediction_history")
    .select("user_id, prediction");

  // user_profiles for full_name and phone
  const { data: userProfiles } = await admin
    .from("user_profiles")
    .select("id, full_name, phone, display_name")
    .in("id", userIds);

  const roleMap: Record<string, string> = {};
  (roles || []).forEach((r: any) => { roleMap[r.user_id] = r.role; });

  const predCountMap: Record<string, number> = {};
  const highRiskMap: Record<string, number> = {};
  (preds || []).forEach((p: any) => {
    predCountMap[p.user_id] = (predCountMap[p.user_id] || 0) + 1;
    if (p.prediction === "High Risk") highRiskMap[p.user_id] = (highRiskMap[p.user_id] || 0) + 1;
  });

  const profileMap: Record<string, any> = {};
  (userProfiles || []).forEach((p: any) => { profileMap[p.id] = p; });

  const users = authUsers.map((u: any) => {
    const profile = profileMap[u.id];
    return {
      id: u.id,
      email: u.email || null,
      // BUG FIX: read full_name from user_profiles OR auth metadata
      full_name: profile?.full_name || u.user_metadata?.full_name || null,
      phone: profile?.phone || u.user_metadata?.phone || u.phone || null,
      created_at: u.created_at,
      role: roleMap[u.id] || "user",
      predictionCount: predCountMap[u.id] || 0,
      highRiskCount: highRiskMap[u.id] || 0,
    };
  });

  return json({ users });
}

// ─── BUG FIX 2 continued: Predictions also get full_name ───
async function handlePredictions(admin: any) {
  const { data: preds } = await admin
    .from("prediction_history")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  if (!preds || preds.length === 0) return json({ predictions: [] });

  const userIds = [...new Set((preds as any[]).map((p: any) => p.user_id))];
  const profileIds = [...new Set((preds as any[]).map((p: any) => p.profile_id).filter(Boolean))];

  // Get auth users for email + full_name
  const { data: authData } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const authUsers = authData?.users || [];
  const emailMap: Record<string, string> = {};
  const nameMap: Record<string, string> = {};
  authUsers.forEach((u: any) => {
    emailMap[u.id] = u.email || "";
    nameMap[u.id] = u.user_metadata?.full_name || "";
  });

  // Also check user_profiles table
  const { data: userProfiles } = await admin
    .from("user_profiles")
    .select("id, full_name")
    .in("id", userIds);
  (userProfiles || []).forEach((p: any) => {
    if (p.full_name) nameMap[p.id] = p.full_name;
  });

  // Health profiles for names
  const { data: healthProfiles } = profileIds.length > 0
    ? await admin.from("health_profiles").select("id, profile_name").in("id", profileIds)
    : { data: [] };
  const hpMap: Record<string, string> = {};
  (healthProfiles || []).forEach((p: any) => { hpMap[p.id] = p.profile_name; });

  const predictions = (preds as any[]).map((p: any) => ({
    id: p.id,
    user_email: emailMap[p.user_id] || null,
    user_full_name: nameMap[p.user_id] || null,
    profile_name: p.profile_id ? (hpMap[p.profile_id] || null) : null,
    age: p.age,
    gender: p.gender,
    bmi: p.bmi,
    ap_hi: p.ap_hi,
    ap_lo: p.ap_lo,
    cholesterol: p.cholesterol,
    glucose: p.glucose,
    smoke: p.smoke,
    alco: p.alco,
    active: p.active,
    prediction: p.prediction,
    // probability is already stored as % (e.g. 53.7) — do NOT multiply by 100
    probability: Number(p.probability),
    created_at: p.created_at,
  }));

  return json({ predictions });
}

// ─── BUG FIX 3: delete_user handler ───
async function handleDeleteUser(admin: any, userId: string, callerUser: any) {
  if (!userId) return json({ error: "user_id is required" }, 400);
  if (userId === callerUser.id) return json({ error: "Cannot delete your own account" }, 400);

  try {
    // Delete all user data first
    await admin.from("prediction_history").delete().eq("user_id", userId);
    await admin.from("health_profiles").delete().eq("user_id", userId);
    await admin.from("user_profiles").delete().eq("id", userId);
    await admin.from("user_roles").delete().eq("user_id", userId);
    await admin.from("notifications").delete().eq("user_id", userId);
    await admin.from("prediction_feedback").delete().eq("user_id", userId);

    // Delete the auth user (requires service role)
    const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
    if (deleteError) throw deleteError;

    // Log the action
    await admin.from("admin_audit_log").insert({
      admin_id: callerUser.id,
      admin_email: callerUser.email,
      action: "delete_user",
      target_user_id: userId,
    });

    return json({ success: true });
  } catch (err: any) {
    return json({ error: err.message }, 500);
  }
}

async function handleHealthProfiles(admin: any) {
  const { data: hps } = await admin
    .from("health_profiles")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: authData } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const emailMap: Record<string, string> = {};
  (authData?.users || []).forEach((u: any) => { emailMap[u.id] = u.email || ""; });

  const { data: predictions } = await admin
    .from("prediction_history")
    .select("profile_id");

  const predCountMap: Record<string, number> = {};
  (predictions || []).forEach((p: any) => {
    if (p.profile_id) predCountMap[p.profile_id] = (predCountMap[p.profile_id] || 0) + 1;
  });

  const profiles = (hps || []).map((p: any) => ({
    id: p.id,
    user_email: emailMap[p.user_id] || null,
    profile_name: p.profile_name,
    relation: p.relation,
    age: p.age,
    gender: p.gender,
    height: Number(p.height),
    weight: Number(p.weight),
    default_ap_hi: p.default_ap_hi,
    default_ap_lo: p.default_ap_lo,
    prediction_count: predCountMap[p.id] || 0,
    created_at: p.created_at,
  }));

  return json({ profiles });
}

// ─── Real weekly trend (replaces Math.random() in dashboard) ───
async function handleWeeklyTrend(admin: any) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: preds } = await admin
    .from("prediction_history")
    .select("created_at, prediction")
    .gte("created_at", sevenDaysAgo.toISOString())
    .order("created_at", { ascending: true });

  const dayMap: Record<string, { total: number; highRisk: number }> = {};
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Seed all 7 days with 0
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = days[d.getDay()];
    dayMap[key] = { total: 0, highRisk: 0 };
  }

  (preds || []).forEach((p: any) => {
    const day = days[new Date(p.created_at).getDay()];
    if (dayMap[day]) {
      dayMap[day].total++;
      if (p.prediction === "High Risk") dayMap[day].highRisk++;
    }
  });

  const weeklyData = Object.entries(dayMap).map(([day, v]) => ({
    day,
    predictions: v.total,
    highRisk: v.highRisk,
  }));

  return json({ weeklyData });
}

async function handleDashboard(admin: any) {
  const { data: predictions } = await admin
    .from("prediction_history")
    .select("*")
    .order("created_at", { ascending: true });

  const { data: authData } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const totalUsers = authData?.users?.length || 0;

  const allPreds = predictions || [];
  const totalPredictions = allPreds.length;
  const highRisk = allPreds.filter((p: any) => p.prediction === "High Risk").length;
  const lowRisk = allPreds.filter((p: any) => p.prediction === "Low Risk").length;

  const avg = (arr: number[]) =>
    arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : 0;

  const avgBmi = avg(allPreds.map((p: any) => Number(p.bmi)));
  const avgSystolic = avg(allPreds.map((p: any) => Number(p.ap_hi)));
  const avgDiastolic = avg(allPreds.map((p: any) => Number(p.ap_lo)));
  const avgCholesterol = avg(allPreds.map((p: any) => Number(p.cholesterol)));

  // Real weekly trend
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayMap: Record<string, { total: number; highRisk: number }> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    dayMap[days[d.getDay()]] = { total: 0, highRisk: 0 };
  }
  allPreds
    .filter((p: any) => new Date(p.created_at) >= sevenDaysAgo)
    .forEach((p: any) => {
      const day = days[new Date(p.created_at).getDay()];
      if (dayMap[day]) { dayMap[day].total++; if (p.prediction === "High Risk") dayMap[day].highRisk++; }
    });
  const weeklyData = Object.entries(dayMap).map(([day, v]) => ({ day, predictions: v.total, highRisk: v.highRisk }));

  const ageBuckets: Record<string, number> = { "20-29": 0, "30-39": 0, "40-49": 0, "50-59": 0, "60-69": 0, "70+": 0 };
  allPreds.forEach((p: any) => {
    const age = Number(p.age);
    if (age < 30) ageBuckets["20-29"]++;
    else if (age < 40) ageBuckets["30-39"]++;
    else if (age < 50) ageBuckets["40-49"]++;
    else if (age < 60) ageBuckets["50-59"]++;
    else if (age < 70) ageBuckets["60-69"]++;
    else ageBuckets["70+"]++;
  });

  const factorCount: Record<string, number> = {};
  allPreds.forEach((p: any) => {
    if (Array.isArray(p.top_factors)) {
      p.top_factors.forEach((f: string) => { factorCount[f] = (factorCount[f] || 0) + 1; });
    }
  });
  const topFactors = Object.entries(factorCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([factor, count]) => ({ factor, count }));

  return json({
    totalUsers, totalPredictions, highRisk, lowRisk,
    avgBmi, avgSystolic, avgDiastolic, avgCholesterol, weeklyData,
    ageDistribution: Object.entries(ageBuckets).map(([range, count]) => ({ range, count })),
    topFactors,
  });
}
