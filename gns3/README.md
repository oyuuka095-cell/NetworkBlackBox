<div align="center">

# 🖧 NETBLACKBOX | GNS3 лаборатори

**Скрипт хэл ба технологи — Сүлжээний хар хайрцаг**

[![GNS3 project татах](https://img.shields.io/badge/ТАТАХ-GNS3%20PORTABLE-2D9B70?style=for-the-badge)](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/gns3/NETBLACKBOX.gns3project)

[Төслийн нүүр хуудас](../README.md) · [Онлайн Dashboard](https://oyuuka095-cell.github.io/NetworkBlackBox/) · [IP хаяглалт](../docs/topology/IP_ADDRESSING.md)

![Монгол тайлбартай topology](../docs/topology/NETBLACKBOX_GNS3_Topology_MN.png)

</div>

## 📦 1. Татаж авах

**[NETBLACKBOX.gns3project](https://raw.githubusercontent.com/oyuuka095-cell/NetworkBlackBox/main/gns3/NETBLACKBOX.gns3project)** — portable project файл, ойролцоогоор 11 KB.

| Агуулагдсан зүйл | Тоо / утга |
| :--- | :--- |
| Router | 2 × Cisco c7200 |
| Switch | 4 × Cisco IOU L2 |
| PC | 6 × VPCS, IP тохиргоотой |
| Ubuntu холболтын цэг | 1 × GNS3 Cloud |
| Нийт зангилаа / холбоос | 13 / 15 |
| Төхөөрөмжийн эхлэх тохиргоо | 6 IOS startup config + 6 VPCS startup |
| Сүлжээний тохиргоо | VLAN 10, 20, 30, 99; HSRP; IP хаяглалт |
| GNS3 эх хувилбар | 2.2.58 |

Архивын SHA-256:
```text
6900d07a730229b9ff9e56ccd6922cc44b6ef1ce31c192ed849bbdb158ad9418
```

> **Portable гэдэг нь бүх Cisco image багтсан гэсэн үг биш.** Топологи, кабель болон эхлэх тохиргоо багтсан. Cisco image, IOU лиценз, Ubuntu VM, SSH private key, нууц үг, runtime cache болон snapshot-ийг тараахгүй. Зураглал, 13 зангилаа, 15 холбоос, архивын CRC болон хадгалагдсан тохиргооны бүтцийг шалгасан. Шинэ компьютерт төхөөрөмжүүдийг boot хийж, ping/SSH дахин баталгаажуулах шаардлагатай.

## ⚙️ 2. Урьдчилж бэлтгэх

- GNS3 2.2.58 (эсвэл тохирох хувилбар), GNS3 VM/IOU дэмждэг Linux compute.
- GNS3 дээр өөрийн хууль ёсны Cisco image болон шаардлагатай IOU зөвшөөрлийг тохируулсан байна.
- VMware эсвэл VirtualBox дээр Ubuntu VM; сүлжээний тусгаарласан host-only adapter.
- RAM 16 GB байвал тохиромжтой. Архивын хоёр router тус бүр 512 MB, дөрвөн switch тус бүр 1024 MB RAM тохиргоотой (нийт 5 GB төхөөрөмжид оноосон; GNS3 VM, Ubuntu болон host-д нэмэлт RAM шаардлагатай).

| Төхөөрөмж | Image-ийн анхны нэр |
| :--- | :--- |
| R1, R2 | `c7200-adventerprisek9-mz.152-4.S7.image` |
| SW1, SW2, SW3, MGMT-SW | `i86bi-linux-l2-adventerprisek9-15.2d.bin` |

Өөрийн зөвшөөрөлтэй image-ээ GNS3-ийн Preferences хэсэгт тохируулна. Өөр image сонговол портын тоо, IOS команд болон тохиргооны нийцлийг шалгана.

## 📂 3. GNS3-д импортлох

1. Дээрх `.gns3project` файлыг татна. Задлах хэрэггүй.
2. GNS3 → **File → Import portable project**.
3. `NETBLACKBOX.gns3project` файлыг сонгоод, хадгалах газар болон төслийн нэр өгнө.
4. Compute байршил сонгох шаардлагатай бол Dynamips/IOU/VPCS-ийг тохирох compute-д байрлуулна. Windows дээр IOU-г GNS3 VM-д ажиллуулна.
5. Image дутуу гэж гарвал өөрийн image-ээ зааж өгнө.
6. Топологи нээгдсэний дараа Ubuntu Cloud-ийг доорх алхмаар холбоно. Үүний дараа төхөөрөмжүүдийг асаана.

![GNS3 бодит screenshot](../docs/topology/GNS3_Topology.png)

## 🔌 4. Ubuntu controller-оо холбох

Зураг дээрх **UBUNTU** нь өөрөө Ubuntu VM биш, тухайн VM рүү холбох **GNS3 Cloud** юм. Өөр компьютер бүрийн Ethernet adapter-ийн нэр өөр байдаг учраас архивт хуучин компьютерийн adapter жагсаалт оруулаагүй. Cloud дээрх `HOST-ONLY` порт нь зөвхөн loopback UDP placeholder бөгөөд жинхэнэ VM холболт биш.

1. Ubuntu VM-д тусдаа host-only сүлжээ үүсгэнэ. Нийтийн/гэрийн LAN-д лабораторийг шууд бүү холбо.
2. GNS3-д node-ууд унтарсан үед UBUNTU–MGMT-SW кабелийг түр устгана.
3. UBUNTU Cloud → Configure → Ethernet interfaces хэсэгт **өөрийн Ubuntu VM-тай ижил тусгаарласан host-only adapter** нэмнэ. UDP placeholder-ийг устгана. Хэрэв Cloud байрлах compute тухайн adapter-ийг харахгүй бол зөв compute дээр Cloud үүсгэнэ.
4. Cloud-ийн сонгосон Ethernet портыг **MGMT-SW Ethernet0/1**-д дахин холбоно.
5. Ubuntu terminal дээр `ip -br link`, `ip -4 -br addr` гэж шалгаж, LAB интерфейсийн нэрийг олно. Доорх жишээний `ens33`-ийг өөрийн интерфейсээр солино. Интернетийн интерфейсийг өөрчлөхгүй.

```bash
LAB_IF=ens33  # Зөвхөн host-only интерфейсээр солино
sudo ip link set "$LAB_IF" up
sudo ip addr replace 192.168.99.100/24 dev "$LAB_IF"
sudo ip route replace 192.168.10.0/24 via 192.168.99.1 dev "$LAB_IF"
sudo ip route replace 192.168.20.0/24 via 192.168.99.1 dev "$LAB_IF"
sudo ip route replace 192.168.30.0/24 via 192.168.99.1 dev "$LAB_IF"
```

Эдгээр нь түр тохиргоо. Ubuntu дахин асаахад өөрийн Netplan/NetworkManager тохиргоонд хадгалж болно.

## 🔐 5. Төхөөрөмжийг асаах, шинэ SSH эрх үүсгэх

GNS3 → **Start all nodes**. Router, switch boot хийж дуусахыг хүлээнэ. R1, R2, SW1, SW2, SW3-ийн console дээр дараах тохиргоог тус бүр хийнэ (MGMT-SW-г SSH-ээр удирдах шаардлагатай бол мөн хийнэ).

```text
enable
configure terminal
enable secret YOUR_PRIVATE_ENABLE_SECRET
username ansible privilege 15 secret YOUR_PRIVATE_SSH_SECRET
ip domain-name blackbox.lab
crypto key generate rsa modulus 2048
ip ssh version 2
line vty 0 4
login local
transport input ssh
end
write memory
```

`YOUR_PRIVATE_...` гэсэн утгуудыг өөрийн хүчтэй нууц үгээр солино. R1/R2 дээр IOS хувилбараас шалтгаалж `ip domain name blackbox.lab` хэрэгтэй байж болно (архивт domain name аль хэдийн байна). Хэрэв RSA команд шууд modulus хүлээж авахгүй бол `crypto key generate rsa` гэж оруулаад 2048 сонгоно. SSH тохиргоог лабораторийн тусгаарласан сүлжээнд л ашиглана. Хуучин Cisco IOS-ийн SSH нийцлийн асуудал гарвал бүх системийн SSH хамгаалалтыг сулруулахгүй; өөрийн лабораторийн тухайн host-д зориулсан тохиргоог шалгана.

## ✅ 6. Холболтыг тестлэх

**PC1**-ийн console:

```text
show ip
ping 192.168.10.1
ping 192.168.20.11
ping 192.168.30.11
```

Бусад VPCS-ийн gateway болон IP жагсаалтыг [эндээс](../docs/topology/IP_ADDRESSING.md) харна. **R1/R2** дээр `show ip interface brief`, `show standby brief`; switch дээр `show vlan brief`, `show ip interface brief` ажиллуулна.

**Ubuntu** дээр:

```bash
ping -c 3 192.168.99.1
ping -c 3 192.168.99.2
ping -c 3 192.168.10.254
ping -c 3 192.168.20.254
ping -c 3 192.168.30.254
ssh ansible@192.168.99.1
```

SSH host key-ийн fingerprint-ийг local console/итгэмжлэгдсэн эх үүсвэрээр баталгаажуулсны дараа хүлээн авна. Төхөөрөмж бүрт SSH холболтоо шалгана.

## 🤖 7. Ansible болон dashboard-ийг ажиллуулах

Ubuntu дээр эх кодыг татаж авна:

```bash
git clone https://github.com/oyuuka095-cell/NetworkBlackBox.git
cd NetworkBlackBox
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
```

Анхны лабораторийн IP хаягийг ашиглах inventory:

```ini
[routers]
R1 ansible_host=192.168.99.1
R2 ansible_host=192.168.99.2

[switches]
SW1 ansible_host=192.168.10.254
SW2 ansible_host=192.168.20.254
SW3 ansible_host=192.168.30.254

[network:children]
routers
switches

[network:vars]
ansible_connection=ansible.netcommon.network_cli
ansible_network_os=cisco.ios.ios
ansible_user=ansible
```

Үүнийг `inventory/hosts.ini` нэрээр үүсгэнэ. MGMT-SW нь IP-тэй ч эх төслийн 5 төхөөрөмжийн автоматжуулалтын inventory-д ороогүй.

```bash
ANSIBLE_LOCAL_TEMP=/tmp .venv/bin/ansible-galaxy collection install -p collections -r collections/nbb-requirements.yml
PYTHONPATH=. .venv/bin/python scripts/configure-ios-credentials.py
(cd frontend && npm ci && npm run build)
NBB_BIND=127.0.0.1 ./scripts/start.sh
```

Node.js 22/npm, Python venv болон шаардлагатай системийн хэрэгслүүдийг суулгасан байна. Нууц үгийн helper нь нууц үгийг Git-д биш хувийн runtime файлд хадгална. Хэрэв өөр өөр төхөөрөмж өөр нууц үгтэй бол хамгаалагдсан Ansible vars ашиглана. Бодит Dashboard-ийг Ubuntu browser дээр `http://127.0.0.1:5173` хаягаар нээж, `.runtime/operator.token` дахь token-оор нэвтэрнэ.

**Automation Center → Collect network state** ажиллуулж Ansible task-ийн үр дүнг шалгана. Archive-ийн эхлэх конфиг дахь VLAN, SSH тохиргоонд хийсэн portability өөрчлөлт нь хуучин baseline-тай зөрүү илрүүлж магадгүй. Зөвшөөрөгдсөн шинэ төлөвийг нягталж, baseline-ийг баталгаажуулахгүйгээр recovery ажиллуулахгүй.

- [Дэлгэрэнгүй суулгах заавар](../docs/INSTALLATION.md)
- [Аюулгүй байдал ба rollback](../docs/SECURITY.md)
- [Бодит туршилтын нотолгоо](../EVIDENCE_INDEX.md)
- [Сүлжээний зураглал, IP болон интерфейс](../docs/topology/IP_ADDRESSING.md)

## 🛠 8. Түгээмэл асуудал

| Асуудал | Шалгах зүйл |
| :--- | :--- |
| Image not found | Тохирох лицензтэй image-ээ GNS3 VM/compute дээр суулгасан эсэх |
| IOU node асахгүй | Linux/GNS3 VM, IOU зөвшөөрөл, image нийцэл, RAM |
| PC4 IP байхгүй | `show ip`; шаардлагатай бол `ip 192.168.20.12 192.168.20.1 24`, дараа нь `save` |
| Gateway ping амжилтгүй | VLAN, switch access port, router interface, HSRP |
| Ubuntu ping амжилтгүй | Cloud-ийн host-only adapter, Ubuntu lab IP, route |
| SSH амжилтгүй | IOS дээр account/RSA key үүсгэсэн эсэх, зөв IP, host key, нууц үг |
| GitHub Pages Dashboard | Энэ нь бодит лабораторид холбогддоггүй read-only demo; дээрх local backend шаардлагатай |

## 📋 9. Архивын аюулгүй хувилбарын өөрчлөлт

- Анхны 13 зангилаа, 15 кабель, интерфейсийн mapping хадгалсан.
- Cisco startup config, бүх PC-ийн IP хаягийг хадгалсан; эх архивт дутуу байсан PC4-ийн IP-г inventory-тай нийцүүлсэн.
- VLAN database-ийн binary файлыг тараахын оронд switch бүрийн startup config-д өөрийн VLAN-г текстээр тодорхойлсон.
- Хувийн SSH түлхүүрүүд, нууц үгийн хэш, boot/runtime cache болон хуучин host adapter жагсаалтыг хассан.
- Импортлосон даруйд автоматаар асаахгүй. Хэрэглэгч эхлээд image болон Cloud-ийг бэлтгэнэ.
