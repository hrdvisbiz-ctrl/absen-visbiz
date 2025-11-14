import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ucqpseuqmcxpjimsidwg.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjcXBzZXVxbWN4cGppbXNpZHdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5OTg4MjMsImV4cCI6MjA3ODU3NDgyM30.zhifNQqYBSHh2eaZBhUssulCweQaRmFMvj55D7IUWbM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
