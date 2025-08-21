const { supabase } = require('../supabase');

exports.fetchPosts = async () => {
  const { data, error } = await supabase
    .from('posts')
    .select('id, user_id, description, image_url, location_name, lat, lng, created_at, rating_fisk, rating_sopp, rating_baer, rating_teltplass')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

exports.fetchPostsPaged = async (limit = 10, from = 0) => {
  const to = from + limit - 1;
  const { data, error } = await supabase
    .from('posts')
    .select('id, user_id, description, image_url, location_name, lat, lng, created_at, rating_fisk, rating_sopp, rating_baer, rating_teltplass')
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return data || [];
};

exports.addPost = async (row) => {
  const user = (await supabase.auth.getUser())?.data?.user;
  const { data, error } = await supabase.from('posts').insert({ ...row, user_id: user?.id }).select().single();
  if (error) throw error;
  return data;
};

exports.toggleLike = async (postId) => {
  const user = (await supabase.auth.getUser())?.data?.user;
  const { data } = await supabase
    .from('likes')
    .select('*')
    .eq('user_id', user.id)
    .eq('post_id', postId)
    .maybeSingle();
  if (data) {
    const { error } = await supabase.from('likes').delete().eq('user_id', user.id).eq('post_id', postId);
    if (error) throw error;
    return { liked: false };
  } else {
    const { error } = await supabase.from('likes').insert({ user_id: user.id, post_id: postId });
    if (error) throw error;
    return { liked: true };
  }
};

exports.getLikeStatus = async (postId) => {
  const user = (await supabase.auth.getUser())?.data?.user;
  if (!user) return { liked: false };
  const { data } = await supabase
    .from('likes')
    .select('user_id, post_id')
    .eq('user_id', user.id)
    .eq('post_id', postId)
    .maybeSingle();
  return { liked: !!data };
};

exports.getLikeCount = async (postId) => {
  const { count, error } = await supabase
    .from('likes')
    .select('post_id', { count: 'exact', head: true })
    .eq('post_id', postId);
  if (error) throw error;
  return count || 0;
};

exports.addComment = async (postId, content) => {
  const user = (await supabase.auth.getUser())?.data?.user;
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: user.id, content })
    .select('id, post_id, user_id, content, created_at')
    .single();
  if (error) throw error;
  return data;
};

exports.getComments = async (postId) => {
  const { data, error } = await supabase
    .from('comments')
    .select('id, content, user_id, created_at')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
};

exports.getCommentsCount = async (postId) => {
  const { count, error } = await supabase
    .from('comments')
    .select('post_id', { count: 'exact', head: true })
    .eq('post_id', postId);
  if (error) throw error;
  return count || 0;
};

exports.subscribeToChanges = (onChange) => {
  try {
    const channel = supabase.channel('changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => onChange?.('posts'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, () => onChange?.('likes'))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => onChange?.('comments'))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  } catch {
    return () => {};
  }
};

exports.subscribeToPost = (postId, onLike, onComment) => {
  try {
    const ch = supabase.channel(`post:${postId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes', filter: `post_id=eq.${postId}` }, onLike)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `post_id=eq.${postId}` }, onComment)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  } catch {
    return () => {};
  }
};

exports.getCurrentUser = async () => (await supabase.auth.getUser())?.data?.user || null;

exports.fetchMyProfile = async () => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', u.id).single();
  if (error) throw error;
  return data;
};

exports.updateMyProfile = async ({ username, avatar_url }) => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const patch = { updated_at: new Date().toISOString() };
  if (typeof username !== 'undefined') patch.username = username;
  if (typeof avatar_url !== 'undefined') patch.avatar_url = avatar_url;
  const { data, error } = await supabase.from('profiles').update(patch).eq('id', u.id).select().single();
  if (error) throw error;
  return data;
};

exports.fetchMyPosts = async () => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const { data, error } = await supabase
    .from('posts')
    .select('id, description, image_url, location_name, created_at')
    .eq('user_id', u.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

exports.followUser = async (targetId) => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const { error } = await supabase.from('follows').insert({ follower_id: u.id, following_id: targetId });
  if (error) throw error;
};

exports.unfollowUser = async (targetId) => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const { error } = await supabase.from('follows').delete().eq('follower_id', u.id).eq('following_id', targetId);
  if (error) throw error;
};

exports.getFollowers = async (userId) => {
  const { data, error } = await supabase
    .from('follows')
    .select('follower_id, profiles!follows_follower_id_fkey(id, username, avatar_url)')
    .eq('following_id', userId);
  if (error) throw error;
  return (data || []).map(r => r.profiles);
};
exports.getFollowing = async (userId) => {
  const { data, error } = await supabase
    .from('follows')
    .select('following_id, profiles!follows_following_id_fkey(id, username, avatar_url)')
    .eq('follower_id', userId);
  if (error) throw error;
  return (data || []).map(r => r.profiles);
};
exports.getFollowCounts = async (userId) => {
  const [followers, following, posts] = await Promise.all([
    supabase.from('follows').select('following_id', { count: 'exact', head: true }).eq('following_id', userId),
    supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('follower_id', userId),
    supabase.from('posts').select('id', { count: 'exact', head: true }).eq('user_id', userId),
  ]);
  return {
    followers: followers.count || 0,
    following: following.count || 0,
    posts: posts.count || 0,
  };
};

exports.fetchMyNotifications = async () => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const { data, error } = await supabase
    .from('notifications')
    .select('id, type, from_user, post_id, created_at, is_read, profiles!notifications_from_user_fkey(id, username, avatar_url)')
    .eq('user_id', u.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};
exports.markNotificationRead = async (id) => {
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw error;
};

exports.addSpot = async ({ type, name, lat, lng }) => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const { data, error } = await supabase.from('spots').insert({ user_id: u.id, type, name, lat, lng }).select().single();
  if (error) throw error;
  return data;
};
exports.fetchSpots = async () => {
  const { data, error } = await supabase.from('spots').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
};

exports.createIssue = async ({ description, device, app_version }) => {
  const u = (await supabase.auth.getUser())?.data?.user;
  const row = { user_id: u?.id || null, description, device: device || null, app_version: app_version || null };
  const { data, error } = await supabase.from('issues').insert(row).select().single();
  if (error) throw error;
  return data;
};
