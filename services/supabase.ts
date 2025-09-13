import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://phahytohbejgwiptfihm.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBoYWh5dG9oYmVqZ3dpcHRmaWhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3NzEwOTYsImV4cCI6MjA3MzM0NzA5Nn0.W9Yd3PucH9elfYTQuTUDZ4GJz7JPhBddFSyiA5zqxkQ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
