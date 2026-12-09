# Rito-Web-ийг 3050 портод байрлуулах

Энэ заавар Ubuntu/Linux, Docker Engine, Buildx, Docker Compose v2.20+ бүхий үндсэн серверт зориулагдсан. Порт 3050 нь Rito-Web-ийн HTTP оролт. Одоо ашиглаж буй HTTPS reverse proxy энэ порт руу дамжуулна. Демо бүрийн дотоод порт зөвхөн Compose сүлжээнд байна.

## 1. Файлуудаа серверт бэлдэх

Docker суулгаагүй бол [Ubuntu-д зориулсан Docker-ийн заавар](https://docs.docker.com/engine/install/ubuntu/)-аар Engine, Buildx, Compose plugin-ийг суулгана. Серверт дараах бүтэцтэй байрлуулна.

```text
/opt/rito/
  Rito-Web/                     # Энэ төсөл, public/demos болон deploy хавтасны хамт
  Rito-Demo-Sources/
    Hynaltiin-sambar/
    Chatbot-AI/
    LoanCorp-API/
```

Rito-Web-ээ SFTP-ээр хуулж болно. Гурван демог туршиж баталгаажуулсан эх кодын хувилбараас хуулна. Эсвэл Git ашиглавал доорх командын дараа тухайн демоны шалгасан commit-ийг checkout хийнэ. Hicrush-Social болон hi-crush-app-ийн браузер хувилбарууд Rito-Web-ийн `public/demos` дотор ирнэ. `node_modules`, `dist`, `.runtime`, хувийн `.env`, байгууллагын өгөгдлийн санг зөөх шаардлагагүй.

```sh
cd /opt/rito
mkdir -p Rito-Demo-Sources
cd Rito-Demo-Sources
git clone https://github.com/Rito1207/Hynaltiin-sambar.git
git clone https://github.com/Rito1207/Chatbot-AI.git
git clone https://github.com/Rito1207/LoanCorp-API.git
```

## 2. Домэйн ба нэвтрэх эрх

Сайт болон самбарын хоёр DNS нэрийг сервер рүү заана. Доорх жишээнд `rito.example.com`, `dashboard.example.com`-ийг өөрийн нэрээр солино. Хоёр дахь нэр нь самбарын өөрийн `/api` зам, нэвтрэх cookie-г тусгаарлана.

```sh
cd /opt/rito/Rito-Web
umask 077
# Анхны суулгалтад ганц удаа ажиллуулна.
test -e .env || printf 'DASHBOARD_HOST=dashboard.example.com\nDASHBOARD_ORIGIN=https://dashboard.example.com\nDASHBOARD_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env
nano .env
```

Одоо ажиллаж буй HTTPS proxy дээр хоёр домэйны хүсэлтийг хоёуланг нь `http://127.0.0.1:3050` руу дамжуулж, анхны Host толгойг хадгална. Жишээ нь Nginx-ийн тухайн хоёр HTTPS virtual host-ийн `location /` дотор:

```nginx
proxy_pass http://127.0.0.1:3050;
proxy_set_header Host $host;
proxy_set_header X-Forwarded-Proto $scheme;
```

TLS сертификат хоёр нэрийг хамарсан байна. Хэрэв зөвхөн LAN дээр шууд 3050 портоор турших бол `.env`-д `BIND_ADDRESS=<серверийн LAN IP>`, `DASHBOARD_ORIGIN=http://dashboard.example.com:3050` гэж өгнө. Самбарын DNS нэр зочны төхөөрөмжөөс мөн тэр IP руу заасан байх ёстой.

## 3. Асаах ба шалгах

```sh
cd /opt/rito/Rito-Web
export RELEASE=v1
docker compose config --quiet
docker compose build && docker compose up -d --no-build --wait
docker compose ps
curl -fsS http://127.0.0.1:3050/api/projects.json
curl -fsS http://127.0.0.1:3050/test-api/loancorp/status
curl -fsS -o /dev/null http://127.0.0.1:3050/widget.html
```

LAN IP-аар холбосон бол шалгах команд дахь 127.0.0.1-ийг тэр IP-аар солино. Зочны утаснаас сайтын `/examples` руу орж бүх таван демог нээнэ. Самбарт анхны удаа `rito-owner` болон `.env`-ийн нууц үгээр нэвтэрч, зочдод зориулсан хязгаарлагдмал эрхтэй хэрэглэгч үүсгэнэ. Админы эрхийг нийтэд түгээхгүй. Нууц үгийн хувьсагч нь шинэ сангийн анхны хэрэглэгчид үйлчилнэ.

Сервер дахин асахад Docker ажиллаж байвал контейнерүүд автоматаар асна. Лог харахад `docker compose logs --tail=100` хэрэглэнэ. Порт эзлэгдсэн бол `ss -ltn 'sport = :3050'` командаар шалгана.

## 4. Шинэ хувилбар оруулах

1. Серверийн `.env` болон өгөгдлийн volume-уудаа хадгална. Самбарын өгөгдөл эсвэл схемд өөрчлөлт орох бол самбарыг түр зогсоож `dashboard-data`, `dashboard-documents` volume-ийн нөөц хуулбарыг авна.
2. Өөрчилсөн эх файл, lockfile болон шинэчилсэн бэлэн демо файлаа анхны байрлалд хуулна. Git ашигладаг хавтсанд шалгасан хувилбараа татаж болно. Серверийн `.env`-ийг дарж хуулж болохгүй.
3. Шинэ хувилбарт давтагдашгүй нэр өгч дараах командыг ажиллуулна.

```sh
cd /opt/rito/Rito-Web
export RELEASE=v2
docker compose config --quiet && docker compose build && docker compose up -d --no-build --wait
docker compose ps
```

Build амжилттай болсон үед л ажиллаж буй контейнерийг солино. Солих мөчид богино тасалдал гарч болно. Дээрх HTTP шалгалтууд болон нэг бодит демо үйлдлийг давтана. Өмнөх image-үүдийг хадгалсан бол rollback хийх команд:

```sh
RELEASE=v1 docker compose up -d --no-build --wait
```

Compose тохиргоо өөрчлөгдсөн бол rollback хийхдээ өмнөх compose файлыг бас сэргээнэ. Өгөгдлийн схем буцаж нийцэхгүй бол тухайн хувилбарын нөөцийг сэргээнэ. Ердийн update-д `down -v` хэрэглэхгүй, энэ нь volume устгана.

Самбарын SQLite, хавсралт, тайлан нэртэй volume-д хадгалагдана. Chatbot-AI, LoanCorp-API нь демоны санах ойн өгөгдлийн сантай тул сервис дахин асахад тестийн өөрчлөлт арилна. Нийтийн hi-crush-app нь браузерын build ашиглана. Локал хөгжүүлэлтийн Expo Go болон `npm.cmd run dev` урсгал тусдаа хэвээр ажиллана.
