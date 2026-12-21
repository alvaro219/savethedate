export const environment = {
  production: false,
  /**
   * URL de la API Laravel (termina en /api). Si se deja vacía, el formulario
   * guarda directamente en Supabase con la anon key (la tabla solo permite INSERT).
   */
  apiUrl: 'http://localhost:8000/api',
  supabaseUrl: 'https://tuqwzvlsaeqlhgjrgvze.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1cXd6dmxzYWVxbGhnanJndnplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM2MjQ4MTYsImV4cCI6MjA3OTIwMDgxNn0.HtsMDrny9mXAmSxmkfHaF04lFvIMYcK_SfDoT15ehL0',
};
