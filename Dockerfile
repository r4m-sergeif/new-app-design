FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY r4m-next.html /usr/share/nginx/html/index.html
COPY typeface /usr/share/nginx/html/typeface
COPY tablet /usr/share/nginx/html/tablet
COPY canvas /usr/share/nginx/html/canvas
COPY patches /usr/share/nginx/html/patches
EXPOSE 80
