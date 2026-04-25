import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://bgbhfvanfvllxhiumnlh.supabase.co"
const supabaseKey = "sb_publishable_3jBGXB0xaS0XSq-_g6GIZQ_GxyHDDQJ"

export const supabase = createClient(supabaseUrl, supabaseKey)
