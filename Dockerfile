FROM nginx:1.30.9-alpine
COPY index.html 404.html robots.txt sitemap.xml /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
COPY documents /usr/share/nginx/html/documents
COPY .well-known /usr/share/nginx/html/.well-known
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
