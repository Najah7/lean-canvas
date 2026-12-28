# Casual Infrastructure Diagram

              +-----------+
              |  Browser  |
              +-----------+
               |         |
         pages |         | API
               v         v
+--------------------+  +--------------------+
| Cloudflare Workers |->|     Cloud Run      |
|      Next.js       |  |         Go         |
|     SSG + SSR      |  |     API + Auth     |
+--------------------+  +--------------------+
                                  |
                                  v
                        +--------------------+
                        |        Neon        |
                        |     PostgreSQL     |
                        +--------------------+

