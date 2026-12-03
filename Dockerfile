FROM nginx:1.27-alpine
COPY dist/quesale-frontend/browser /usr/share/nginx/html
