<div align="center">

# 🛰️ NETBLACKBOX

### СҮЛЖЭЭНИЙ ХАР ХАЙРЦАГ

**Сүлжээний доголдлыг илрүүлэх, нотлох баримт хадгалах, шалтгааныг тодорхойлох, Ansible-аар хяналттай сэргээх систем**

**Скрипт хэл ба технологи хичээлийн төслийн ажил**

[![Ansible](https://img.shields.io/badge/Ansible-%D0%90%D0%B2%D1%82%D0%BE%D0%BC%D0%B0%D1%82%D0%B6%D1%83%D1%83%D0%BB%D0%B0%D0%BB%D1%82-161B22?style=flat-square&logo=ansible&logoColor=white)](playbooks/)
[![Python](https://img.shields.io/badge/Python-Backend-3776AB?style=flat-square&logo=python&logoColor=white)](backend/)
[![React](https://img.shields.io/badge/React-Dashboard-087EA4?style=flat-square&logo=react&logoColor=white)](frontend/)
[![GNS3](https://img.shields.io/badge/GNS3-%D0%9B%D0%B0%D0%B1%D0%BE%D1%80%D0%B0%D1%82%D0%BE%D1%80%D0%B8-2D9B70?style=flat-square)](gns3/)
[![Experiments](https://img.shields.io/badge/EXP--00%E2%80%9311-12_%D1%82%D1%83%D1%80%D1%88%D0%B8%D0%BB%D1%82-7C3AED?style=flat-square)](EVIDENCE_INDEX.md)

[![OPEN DASHBOARD](https://img.shields.io/badge/%E2%96%B6_%D0%9E%D0%9D%D0%9B%D0%90%D0%99%D0%9D_DASHBOARD-%D0%9D%D0%AD%D0%AD%D0%A5-0A958B?style=for-the-badge&logo=github&logoColor=white)](https://oyuuka095-cell.github.io/NetworkBlackBox/)

[**Dashboard нээх**](https://oyuuka095-cell.github.io/NetworkBlackBox/) · [**GNS3 project татах**](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/gns3/NETBLACKBOX.gns3project) · [**GNS3 зураглал**](docs/topology/IP_ADDRESSING.md) · [**Interactive Topology**](https://oyuuka095-cell.github.io/NetworkBlackBox/#live-network-topology) · [**Туршилтын нотолгоо**](EVIDENCE_INDEX.md) · [**Суулгах заавар**](docs/INSTALLATION.md)

[![PPT татах](https://img.shields.io/badge/PPTX-%D0%A2%D0%B0%D1%82%D0%B0%D1%85-D24726?style=for-the-badge&logo=microsoftpowerpoint&logoColor=white)](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/presentation/NETBLACKBOX-Real-Laboratory-Evidence.pptx)

[**Танилцуулга (24 слайд)**](presentation/NETBLACKBOX-Real-Laboratory-Evidence.pptx)

**Ansible + Problem + Solution + Test = Startup**

</div>

---

> [!TIP]
> **Анх удаа үзэж байгаа бол:** дээрх Dashboard холбоосыг нээнэ үү. Зүүн талын **Live Network Topology** цэснээс сүлжээг харж, төхөөрөмж дээр дарж мэдээлэл үзнэ. **Automation Center** цэснээс Ansible ажиллагааны жишээ бүртгэлийг харна. Программ суулгах шаардлагагүй!

> [!IMPORTANT]
> GitHub Pages дээрх нийтэд нээлттэй Dashboard нь **DEMO · READ ONLY** горимтой бөгөөд жишээ өгөгдөл ашигладаг. Энэ нь бодит GNS3 төхөөрөмжтэй холбогдохгүй, Ansible тушаал ажиллуулахгүй. Лабораторийн бодит үр дүнг [evidence/](evidence/), [reports/](reports/) болон [screenshots/](screenshots/) хавтсаас шалгана.

---

## 1. 💡 Төслийн санаа — Яагаад «хар хайрцаг» гэж нэрлэсэн бэ?

Онгоцонд осол, гэмтэл гарсны дараа нислэгийн мэдээлэл болон үйл явдлын дарааллыг хар хайрцагнаас шинжилдэг. Харин сүлжээний төхөөрөмж доголдвол инженер олон router, switch рүү тус тусад нь нэвтэрч, ямар өөрчлөлт гарсныг гараар хайх тохиолдол түгээмэл.

**NETBLACKBOX** нь энэ асуудлыг сүлжээний түвшинд шийдэх зорилготой. Төхөөрөмжийн төлөв, тохиргооны хувилбар, доголдлын шалтгаан, Ansible ажиллагаа болон сэргээсний дараах баталгаажуулалтыг нэг системд бүртгэнэ.

| ✈️ Онгоцны хар хайрцаг | 🛰️ Сүлжээний хар хайрцаг |
| :--- | :--- |
| Нислэгийн явцын мэдээлэл | Router, switch-ийн төлөв ба тохиргоо |
| Үйл явдлын цагийн дараалал | Доголдол, өөрчлөлт, Ansible job-ийн бүртгэл |
| Ослын дараах шинжилгээ | Үндсэн шалтгааны шинжилгээ (Root Cause Analysis) |
| Мэдээлэлд тулгуурласан шийдвэр | Инженерийн зөвшөөрөлтэй, автоматжуулсан сэргээх ажиллагаа |

NETBLACKBOX нь тасралтгүй бүх packet-ийг бичдэг төхөөрөмж биш; тогтмол цуглуулалт, хэмжилт, үйл явдлын бүртгэлд тулгуурладаг лабораторийн систем юм.

## 2. 🎯 Асуудал → Шийдэл → Туршилт → Бүтээгдэхүүн

| Шалгуур | Төслийн хэрэгжилт |
| :--- | :--- |
| **PROBLEM — Асуудал** | Доголдлын шалтгааныг гараар хайхад хугацаа шаардагдах, тохиргооны өөрчлөлт алдагдах, олон төхөөрөмж дээр ижил ажлыг давтан хийх. |
| **ANSIBLE — Автоматжуулалт** | Олон төхөөрөмжөөс мэдээлэл болон тохиргоо цуглуулах, нөөцлөх, зөвшөөрөгдсөн портын төлөв ба VLAN-ийг сэргээх. |
| **SOLUTION — Шийдэл** | Доголдол илрүүлэх, нотолгоо хадгалах, төлөв харуулах, шалтгаан тайлбарлах, хяналттай сэргээх үйлдлийг нэг Dashboard-д нэгтгэсэн. |
| **TEST — Туршилт** | GNS3 лабораторид EXP-00–EXP-11 гэсэн 12 туршилтын хувилбараар ажиллагааг шалгаж, зураг болон боломжтой raw log-уудыг хадгалсан. |
| **STARTUP — Бүтээгдэхүүний боломж** | Байгууллагын жижиг, дунд сүлжээний инженерүүдэд зориулсан хяналт, өөрчлөлтийн түүх, доголдлын шинжилгээний бүтээгдэхүүний прототип. |

**Зорилго:** инженерийн давтагддаг ажлыг багасгах, алдаа гарсан үед ямар үйл явдал болсныг нотолгоотой харах, сэргээх ажиллагааг аюулгүй бөгөөд давтагдахуйц болгох.

## 3. 🏗️ Системийн архитектур

<p align="center">
  <img src="docs/architecture/NETBLACKBOX_Architecture.png" alt="NETBLACKBOX системийн архитектур" width="100%">
</p>

*Зураг 1. Системийн концепц архитектур.*

Систем гурван үндсэн давхаргатай.

| Давхарга | Үүрэг |
| :--- | :--- |
| **Сүлжээ (Network)** | GNS3 дахь Cisco IOS/IOU router, switch болон төгсгөлийн компьютерууд. |
| **Автоматжуулалт ба өгөгдөл (Backend)** | Ubuntu дээрх Ansible болон Python/FastAPI нь SSH, ICMP ашиглан мэдээлэл цуглуулна. SQLite-д үйл явдал хадгалж, тохиргоог харьцуулна. |
| **Хэрэглэгчийн интерфейс (Frontend)** | React/TypeScript Dashboard нь төхөөрөмжийн төлөв, topology, доголдол, ажилбарын бүртгэл, тайланг харуулна. |

### Доголдол гарвал систем яаж ажиллах вэ?

```mermaid
flowchart TD
    A["Cisco төхөөрөмжүүд"] -->|"SSH, ICMP"| B["Ansible / Python · Мэдээлэл цуглуулах"]
    B --> C["Тохиргооны нөөц ба төлөв"]
    C --> D{"Зөрүү эсвэл доголдол илэрсэн үү?"}
    D -->|"Үгүй"| E["Хэвийн төлөв бүртгэх"]
    D -->|"Тийм"| F["Incident + шалтгаан + нотолгоо"]
    F --> G["Dashboard дээр инженерт харуулах"]
    G --> H{"Инженер сэргээхийг зөвшөөрөв үү?"}
    H -->|"Тийм"| I["Ansible · Нөөцлөх, шалгах, сэргээх"]
    H -->|"Үгүй"| J["Өөрчлөлт хийхгүй"]
    I --> K["IOS төлөв ба endpoint холболт шалгах"]
    K --> L["Үр дүнг Timeline-д бүртгэх"]
    E --> L
    J --> L
```

## 4. 🌐 GNS3 лабораторийн сүлжээний зураглал

<p align="center">
  <a href="docs/topology/NETBLACKBOX_GNS3_Topology_MN.png">
    <img src="docs/topology/NETBLACKBOX_GNS3_Topology_MN.png" alt="NETBLACKBOX GNS3 — Монгол тайлбартай VLAN, HSRP, IP болон портын зураглал" width="100%">
  </a>
</p>

*Зураг 2. Бодит GNS3 зураглал, inventory болон IP хаяглалтын баримтаас боловсруулсан тайлбар схем. Шугамын өнгө нь холбоосын бүлгийг илэрхийлнэ; бодит ажиллагааны төлөв эсвэл packet-ийн хэмжээ биш.*

| 13 зангилаа | 2 router | 3 access switch | 3 VLAN | 6 PC |
| :---: | :---: | :---: | :---: | :---: |
| Ubuntu, MGMT-SW зэрэг | R1, R2 | SW1, SW2, SW3 | Санхүү, IT, HR | PC1–PC6 |

### GNS3 дээр бодитоор байгуулсан зураглал

<p align="center">
  <a href="docs/topology/GNS3_Topology.png">
    <img src="docs/topology/GNS3_Topology.png" alt="GNS3 программ дээр байгуулсан бодит лаборатори" width="100%">
  </a>
</p>

*Зураг 3. GNS3 программын бодит screenshot. Энэ зурагнаас router, switch-ийн интерфейс болон кабелийн холбоосыг шалгасан.*

### Төхөөрөмж тус бүр юу хийдэг вэ?

| Төхөөрөмж | IP хаяг / сүлжээ | Монгол тайлбар |
| :--- | :--- | :--- |
| **Ubuntu** | `192.168.99.100` | Ansible controller — төхөөрөмжүүд рүү SSH холболтоор нэвтэрч мэдээлэл, тохиргоо цуглуулна. |
| **MGMT-SW** | Удирдлагын сегмент | Ubuntu, R1, R2-ийг холбох L2 switch (VLAN 99, 192.168.99.10); 5 төхөөрөмжийн Ansible inventory-д орохгүй. |
| **R1** | `192.168.99.1` | Router — VLAN-уудын хооронд packet чиглүүлж, R2-той HSRP-ээр нөөц gateway бүрдүүлнэ. |
| **R2** | `192.168.99.2` | Router — R1-тэй хамт gateway-ийн өндөр хүртээмжийг хангах зориулалттай. |
| **SW1** | `192.168.10.254` | Санхүүгийн хэлтсийн VLAN 10 болон PC1, PC2 холболт. |
| **SW2** | `192.168.20.254` | IT хэлтсийн VLAN 20 болон PC3, PC4 холболт. |
| **SW3** | `192.168.30.254` | Хүний нөөцийн VLAN 30 болон PC5, PC6 холболт. |

### VLAN ба IP хаяглалт

| Хэлтэс | VLAN | Дэд сүлжээ | PC-үүдийн IP | HSRP виртуал gateway |
| :--- | :---: | :--- | :--- | :--- |
| 🟢 Санхүү (Finance) | 10 | `192.168.10.0/24` | PC1: `.11`, PC2: `.12` | `192.168.10.1` |
| 🔵 Мэдээллийн технологи (IT) | 20 | `192.168.20.0/24` | PC3: `.11`, PC4: `.12` | `192.168.20.1` |
| 🟣 Хүний нөөц (HR) | 30 | `192.168.30.0/24` | PC5: `.11`, PC6: `.12` | `192.168.30.1` |

**Жишээ:** Finance-ийн PC1 өөр VLAN-ийн PC3 руу ping хийхэд SW1-ээр дамжин тухайн үед идэвхтэй HSRP gateway/router-оор чиглүүлэгдэнэ. R1 болон R2 хоёулаа гурван access switch-тэй холбогдсон тул нэг gateway доголдсон үед HSRP нөгөө төхөөрөмж рүү шилжих боломж олгоно. Шилжилтийн хугацааг хэмжилтгүйгээр таамаглаагүй.

<details>
<summary><strong>🔌 Бүх 15 холбоосын интерфейсийн бүртгэл (дарж дэлгэнэ)</strong></summary>

| Эх төхөөрөмж · интерфейс | Холбогдсон төхөөрөмж · интерфейс | Зориулалт |
| :--- | :--- | :--- |
| Ubuntu · e0 | MGMT-SW · e0/1 | Ansible удирдлагын сүлжээ |
| R1 · Gi0/0 | MGMT-SW · e0/2 | Удирдлага |
| R2 · Gi0/0 | MGMT-SW · e0/0 | Удирдлага |
| R1 · Gi1/0 | SW1 · e0/0 | VLAN 10 uplink |
| R2 · Gi1/0 | SW1 · e0/3 | VLAN 10 нөөц uplink |
| R1 · Gi2/0 | SW2 · e0/0 | VLAN 20 uplink |
| R2 · Gi2/0 | SW2 · e0/3 | VLAN 20 нөөц uplink |
| R1 · Gi3/0 | SW3 · e0/0 | VLAN 30 uplink |
| R2 · Gi3/0 | SW3 · e0/3 | VLAN 30 нөөц uplink |
| SW1 · e0/1 | PC1 · e0 | VLAN 10 access |
| SW1 · e0/2 | PC2 · e0 | VLAN 10 access |
| SW2 · e0/1 | PC3 · e0 | VLAN 20 access |
| SW2 · e0/2 | PC4 · e0 | VLAN 20 access |
| SW3 · e0/1 | PC5 · e0 | VLAN 30 access |
| SW3 · e0/2 | PC6 · e0 | VLAN 30 access |

Интерфейсийн тэмдэглэгээг GNS3 screenshot-аас авсан. Ubuntu дотор интерфейсийн нэр өөр байж болно.

</details>

### Ansible энэ topology дээр хэрхэн ажиллах вэ?

1. Ubuntu-ийн Ansible inventory-д R1, R2, SW1, SW2, SW3 гэсэн таван удирдах төхөөрөмж бүртгэгдэнэ.
2. Ansible SSH-ээр IOS мэдээлэл, интерфейс, running configuration, VLAN ба HSRP төлөвийг уншина.
3. Python нь батлагдсан тохиргоотой харьцуулж, доголдол болон зөрүүг илрүүлнэ.
4. Dashboard дээр төхөөрөмжийн төлөв, шалтгааны нотолгоог харуулна.
5. Инженер зөвшөөрсөн тохиолдолд Ansible зөвхөн зөвшөөрөгдсөн access-port сэргээх ажиллагааг гүйцэтгэнэ.
6. IOS болон хэрэглэгчийн PC-ийн холболтыг дахин шалгаж, үр дүнг Timeline-д хадгална.

[**📂 Дэлгэрэнгүй IP хаяглалт ба портын хүснэгт**](docs/topology/IP_ADDRESSING.md) · [**📂 GNS3 лабораторийн материал**](gns3/) · [**🔗 Interactive Topology нээх**](https://oyuuka095-cell.github.io/NetworkBlackBox/#live-network-topology)

> [!NOTE]
### ⬇️ Бодит GNS3 project татах

[![GNS3 portable project татах](https://img.shields.io/badge/ТАТАХ-GNS3%20PORTABLE-2D9B70?style=for-the-badge)](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/gns3/NETBLACKBOX.gns3project)

[**NETBLACKBOX.gns3project**](gns3/NETBLACKBOX.gns3project) · [**Монгол хэл дээрх импортлох, холбох, Ansible ажиллуулах заавар**](gns3/README.md)

13 зангилаа, 15 холбоос, Cisco startup config, VPCS IP тохиргоо бүхий portable project. GNS3 дээр File → Import portable project гэж нээнэ. Cisco image болон IOU зөвшөөрөл, Ubuntu VM, өөрийн SSH нууц үг/түлхүүрийг хэрэглэгч тусад нь бэлтгэнэ. Архивын бүтэц ба CRC шалгагдсан; өөр орчинд boot/ping тестийг шинээр хийх шаардлагатай.

## 5. 🖥️ Dashboard — Системийг өөрөө туршиж үзээрэй

<p align="center">
  <a href="https://oyuuka095-cell.github.io/NetworkBlackBox/">
    <img src="screenshots/01_Network_Overview.png" alt="NETBLACKBOX Network Overview дэлгэц" width="100%">
  </a>
</p>

*Зураг 4. Лабораторийн dashboard-ийн дэлгэцийн зураг. Зурган дээр дарж онлайн Demo Mode нээнэ.*

| Цэс | Харах боломжтой мэдээлэл |
| :--- | :--- |
| 📊 **Overview** | Төхөөрөмжийн төлөв, идэвхтэй доголдол, тохиргооны зөрүү, сүүлийн ажиллагаа |
| 🌐 **Live Network Topology** | Интерактив сүлжээний зураглал, интерфейс ба төгсгөлийн төхөөрөмжийн төлөв |
| 🖧 **Device Management** | IP хаяг, IOS мэдээлэл, интерфейс, VLAN болон HSRP төлөв |
| 🚨 **Incident Center** | Бүртгэгдсэн доголдлууд, эрэмбэ, төлөв, илэрсэн хугацаа |
| 🔎 **Root Cause Analysis** | Хүлээгдэж байсан болон бодит төлөвийг харьцуулж шалтгаан тайлбарлах |
| 🧩 **Configuration Drift** | Батлагдсан тохиргоо ба ажиглагдсан тохиргооны мөрийн ялгаа |
| 💾 **Backup Center** | Тохиргооны хувилбарууд болон SHA-256 хэш |
| ⚙️ **Automation Center** | Ansible job, task-ийн дараалал, амжилт ба алдааны бүртгэл |
| 🛡️ **Recovery Center** | Зөвшөөрөл, урьдчилсан шалгалт, зөвшөөрөгдсөн сэргээх ажиллагааны түүх |
| 🕒 **Black Box Timeline** | Үйл явдлын цагийн дараалал болон нотолгоо |
| 📈 **Analytics and Reports** | Найдвартай ажиллагаа, job-ийн амжилтын хувь, боломжтой recovery хэмжилт, CSV |
| 🎛️ **Settings** | Өнгөний горим, хөдөлгөөнт дүрслэл, тайлбарын хэл, API мэдээлэл |

[**↗ Dashboard-ийн 12 цэсийг үзэх**](https://oyuuka095-cell.github.io/NetworkBlackBox/) · [**Бусад бодит screenshot**](screenshots/)

## 6. ⚙️ Ansible яг хаана ашиглагдсан бэ?

Ansible нь зөвхөн нэр төдий ашигласан технологи биш — системийн төхөөрөмжөөс мэдээлэл авах, тохиргоо нөөцлөх, зөвшөөрөгдсөн сэргээх ажиллагааны **үндсэн автоматжуулалтын хэрэгсэл** юм.

| Хэрэглээ | Төслийн бодит ажиллагаа |
| :--- | :--- |
| **Inventory** | Удирдах router, switch болон тэдгээрийн холболтын мэдээллийг тодорхойлно. |
| **Playbook (YAML)** | Төхөөрөмжөөс мэдээлэл авах, running configuration нөөцлөх, зөвшөөрөгдсөн үйлдэл хийх ажлын дарааллыг тодорхойлно. |
| **Network collection** | Cisco IOS төхөөрөмжтэй холбогдож тохиргоо, интерфейс, VLAN болон HSRP мэдээллийг цуглуулна. |
| **Backup** | Олон төхөөрөмжийн тохиргоог цуглуулж, хадгалсан нөөцийн SHA-256 хэшийг шалгана. |
| **Recovery** | Инженер зөвшөөрсний дараа access port-ыг идэвхжүүлэх эсвэл батлагдсан VLAN-д буцаах хязгаарлагдмал үйлдэл хийнэ. |
| **Verification** | Үйлдлийн өмнөх ба дараах төлөвийг дахин шалгаж, үр дүн болон алдааг системд бүртгэнэ. |

**Сэргээх ажиллагаа шууд автоматаар хийгдэхгүй.** Эхлээд зөвшөөрөл, төхөөрөмжийн тохиргооны нөөц, батлагдсан төлөв, зөвшөөрөгдсөн порт ба VLAN-ийг шалгана. IOS шалгалт амжилттай болсон ч хэрэглэгчийн endpoint холболтыг бие даан баталгаажуулна.

[📂 Ansible playbooks](playbooks/) · [📂 Inventory](inventory/) · [📂 Collections](collections/) · [📂 Backend код](backend/)

### Скрипт хэл ба технологи хичээлтэй хэрхэн холбогдох вэ?

| Хэл, технологи | Хэрэгжүүлсэн зүйл |
| :--- | :--- |
| **YAML / Ansible** | Автоматжуулалтын ажлын дараалал, inventory, сүлжээний тохиргоо цуглуулах ба сэргээх playbook |
| **Python / FastAPI** | Мэдээлэл боловсруулах, дүрэмд тулгуурласан алдаа илрүүлэлт, API, Ansible job зохицуулалт |
| **Shell / Bash** | Системийн туслах скрипт, туршилтын команд, log цуглуулах ажиллагаа |
| **TypeScript / React / Vite** | Интерактив интерфейс, сүлжээний зураглал, график, API өгөгдөл дүрслэх |
| **HTML / CSS** | Dashboard-ийн responsive харагдалт, animation, dark/light mode |
| **SQL / SQLite** | Үйл явдал, төхөөрөмжийн ажиглалт, доголдол, job-ийн өгөгдөл хадгалах |
| **Git / GitHub Actions / Pages** | Эх кодын хувилбарын удирдлага, Dashboard build болон нийтэд нээлттэй demo байршуулалт |
| **SHA-256** | Тохиргооны нөөц файл өөрчлөгдсөн эсэхийг хэшээр шалгах |

## 7. 🧪 Лабораторийн 12 туршилт — Нотлох баримт

Доорх хүснэгт нь repository-д байгаа туршилтын зураг, тайлбар, log-д тулгуурласан. Туршилтыг сонгож **EXP холбоос дээр дарвал** дэлгэрэнгүй нотолгоог үзнэ.

| № | Туршилтын зорилго | Нотолгоонд харагдсан үр дүн |
| :--- | :--- | :--- |
| [EXP-00](evidence/EXP-00/README.md) | Орчны бэлэн байдал | Ubuntu, Python, Ansible болон application listener-ийн нотолгоо. |
| [EXP-01](evidence/EXP-01/README.md) | Сүлжээний холболт | Удирдлагын холболт, сонгосон inter-VLAN ба HSRP шалгалт. Зарим эхний timeout ажиглагдсан. |
| [EXP-02](evidence/EXP-02/README.md) | Ansible-аар тохиргоо нөөцлөх | 5 төхөөрөмжийн нөөцлөлт 16.092 секунд; 5 baseline checksum шалгалт OK. [Log](reports/EXP02/) |
| [EXP-03](evidence/EXP-03/README.md) | Тохиргооны зөрүү илрүүлэх | Зөвшөөрөгдөөгүй description өөрчлөлтийг CLI diff, Dashboard-д илрүүлсэн. [Log](reports/EXP03/) |
| [EXP-04](evidence/EXP-04/README.md) | Портын доголдол илрүүлэх | SW1 Ethernet0/1 shutdown болоход PC1-ийн ping амжилтгүй болсон. |
| [EXP-05](evidence/EXP-05/README.md) | Хяналттай сэргээх | Recovery job амжилттай; эхний timeout-уудын дараа gateway болон inter-VLAN ping хариу сэргэсэн. |
| [EXP-06](evidence/EXP-06/README.md) | HSRP failover | R2 Group 10 дээр Active болсон. ICMP timeout ажиглагдсан; failover хугацаа хэмжигдээгүй. |
| [EXP-07](evidence/EXP-07/README.md) | VLAN зөрүү ба сэргээх | Хүлээгдсэн VLAN 10, ажиглагдсан VLAN 20; recovery job амжилттай. Endpoint баталгаажуулалт бүрэн биш. |
| [EXP-08](evidence/EXP-08/README.md) | Төхөөрөмж offline болох | 5-аас 4 төхөөрөмж reachable; SW3 мэдээлэл цуглуулах үед timeout. [Log](reports/EXP08/) |
| [EXP-09](evidence/EXP-09/README.md) | Давтан ажиллуулах туршилт | Сүүлийн backup run дээр changed=0, failed=0; нөөцийн хэш харьцуулсан. [Log](reports/EXP09/) |
| [EXP-10](evidence/EXP-10/README.md) | Гараар сэргээх болон Ansible | Гараар сэргээхэд тайланд 45.53 секунд бүртгэсэн; автомат сэргээх хугацаа бүртгэгдээгүй тул хурдны өсөлтийг тооцоогүй. |
| [EXP-11](evidence/EXP-11/README.md) | Эцсийн холболтын шалгалт | Raw log-д таван удирдлагын IP-ээс ICMP хариу бүртгэгдсэн. Дөрвөн IP-ийн бүрэн 20/20 ping; SW3-ийн эцсийн статистик мөр тасарсан. [Raw log](reports/EXP11/final_connectivity.log) |

### 📌 Баталгаажсан гол хэмжилтүүд

<div align="center">

| 5 / 5 | 16.092 сек | 4 / 5 | 20 / 20 |
| :---: | :---: | :---: | :---: |
| Нөөцөлсөн төхөөрөмж | Нийт backup job-ийн хугацаа | Offline туршилтын reachable төхөөрөмж | Эцсийн log-ийн бүрэн статистиктай 4 төхөөрөмжийн ping |
| EXP-02 | EXP-02 | EXP-08 | EXP-11 |

</div>

> [!NOTE]
> Эдгээр нь лабораторид ажиглагдсан үр дүн. Бүх нөхцөлд 100% найдвартай ажиллах, автомат сэргээх нь тодорхой хувиар хурдан гэх мэт хэмжилтээр батлагдаагүй дүгнэлт хийгээгүй. Онлайн Demo Mode-ийн тоон үзүүлэлтийг бодит туршилтын үр дүн гэж ашиглахгүй.

[**📁 Бүх туршилтын нотолгооны индекс**](EVIDENCE_INDEX.md) · [**📁 Командын бодит log-ууд**](reports/) · [**📁 Нотолгоог унших заавар**](EVIDENCE_GUIDE.md)

## 8. 📂 Repository-ийн бүтэц

```text
NetworkBlackBox/
├── .github/workflows/  # GitHub Pages автоматаар нийтлэх
├── backend/            # Python, FastAPI, өгөгдөл, шинжилгээ
├── collections/        # Ansible collection-ийн материал
├── frontend/           # React Dashboard, TypeScript, CSS
├── inventory/          # Төхөөрөмжийн бүртгэл
├── playbooks/          # Ansible автоматжуулалтын playbook
├── scripts/            # Ажиллуулах туслах скриптүүд
├── tests/              # Системийн шалгалтын код
├── docs/               # Архитектур, IP, API, суулгах заавар
├── gns3/               # GNS3 лабораторийн материал
├── evidence/           # EXP-00–EXP-11 туршилтын нотолгоо
├── reports/            # Бодит туршилтын raw log
├── screenshots/        # Dashboard-ийн зураг
├── presentation/       # Хамгаалалтын танилцуулгын материал
└── README.md           # Төслийн ерөнхий танилцуулга
```

## 9. 🚀 Хэрхэн ажиллуулах вэ?

### А. Зөвхөн танилцах — 1 товч, суулгалтгүй

[**NETBLACKBOX Dashboard нээх →**](https://oyuuka095-cell.github.io/NetworkBlackBox/)

GitHub Pages дээрх жишээ өгөгдөлтэй read-only хувилбарыг ямар ч лабораторийн төхөөрөмжгүйгээр үзэж болно. Demo горимд бодит ажиллагаа эхлүүлэх товчлуурууд идэвхгүй.

### Б. Бодит лабораторид турших — GNS3 + Ubuntu + Ansible

Эхлээд [NETBLACKBOX.gns3project](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/gns3/NETBLACKBOX.gns3project)-ийг татаж, [GNS3 импортлох заавар](gns3/README.md)-аар лабораторийг бэлтгэнэ. Дараа нь Ubuntu дээр эх кодыг татаж авна:

```bash
git clone https://github.com/oyuuka095-cell/NetworkBlackBox.git
cd NetworkBlackBox
```

Дараа нь лабораторийг өөрийн IP хаяглалт, төхөөрөмжийн image, inventory болон зөвшөөрөгдсөн SSH тохиргоонд тааруулж, repository-ийн дараах зааврыг ашиглана.

- [Суулгах дэлгэрэнгүй заавар](docs/INSTALLATION.md)
- [Эхлүүлэх товч заавар](docs/QUICK_START.md)
- [Backend API-ийн баримтжуулалт](docs/API.md)
- [Архитектурын дэлгэрэнгүй](docs/ARCHITECTURE.md)
- [GNS3 материал ба шаардлага](gns3/)

**Аюулгүй байдал:** operator token, SSH нууц үг, төхөөрөмжийн нууц тохиргоо, лицензтэй Cisco image-ийг нийтэд байршуулж болохгүй. Бодит Backend-ийг нийтэд нууц үггүй нээхгүй. GitHub Pages нь backend эсвэл Ansible ажиллуулдаг сервер биш.

## 10. 🧭 Цаашдын хөгжүүлэлт ба дүгнэлт

NETBLACKBOX нь **лабораторийн прототип** бөгөөд бодит сүлжээний инженерийн асуудлыг Ansible, скрипт хэл, өгөгдөл боловсруулалт болон веб технологийн тусламжтайгаар нэг систем болгон шийдэх боломжийг харуулсан.

Цаашид автомат болон гараар сэргээх хугацааг ижил нөхцөлд олон удаа хэмжих, илрүүлэлтийн хугацаа болон MTTR (сэргээх дундаж хугацаа)-г баталгаажуулах, олон төхөөрөмжийн ачааллыг турших, эрхийн түвшин ба мэдэгдлийг сайжруулах, SNMP/Streaming Telemetry зэрэг нэмэлт эх үүсвэртэй холбох боломжтой.

---

<div align="center">

### NETBLACKBOX · NETWORK INCIDENT INTELLIGENCE

**Доголдлыг илрүүл. Нотолгоог хадгал. Шалтгааныг ойлго. Хяналттай сэргээ.**

[**Онлайн Dashboard**](https://oyuuka095-cell.github.io/NetworkBlackBox/) · [**Туршилтын нотолгоо**](EVIDENCE_INDEX.md) · [**Танилцуулгын PPT татах**](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/presentation/NETBLACKBOX-Real-Laboratory-Evidence.pptx)

*Скрипт хэл ба технологи · Лабораторийн төслийн ажил*

</div>
