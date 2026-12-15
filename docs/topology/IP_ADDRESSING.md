<div align="center">

# 🌐 GNS3 лабораторийн topology ба IP хаяглалт

**NETBLACKBOX · Скрипт хэл ба технологи**

[Төслийн нүүр хуудас](../../README.md) · [Интерактив topology](https://oyuuka095-cell.github.io/NetworkBlackBox/#live-network-topology)

![Монгол тайлбартай сүлжээний зураглал](NETBLACKBOX_GNS3_Topology_MN.png)

</div>

> Ангилсан өнгө нь холбоос болон VLAN-ийн бүлгийг илэрхийлнэ. Шууд хэмжсэн төхөөрөмжийн төлөв биш.

## Бодит лабораторийн screenshot

![GNS3 дээр байгуулсан бодит topology](GNS3_Topology.png)

## Сүлжээний бүтэц

Лабораторид 2 router, 3 удирдах access switch, 1 удирдлагын switch, 6 VPCS болон 1 Ubuntu controller буюу нийт 13 зангилаа, 15 холбоос байна. Анхны GNS3 screenshot дахь кабель, интерфейсийн нэрийг тайлбар схемд ашигласан. IP хаяглалт нь endpoint inventory ба лабораторийн log-д нийцнэ.

| Төхөөрөмж | Удирдлагын IP | Үүрэг |
| :--- | :--- | :--- |
| Ubuntu | `192.168.99.100` | Ansible controller |
| R1 | `192.168.99.1` | Routing / HSRP |
| R2 | `192.168.99.2` | Routing / HSRP |
| SW1 | `192.168.10.254` | Finance / VLAN 10 |
| SW2 | `192.168.20.254` | IT / VLAN 20 |
| SW3 | `192.168.30.254` | HR / VLAN 30 |
| MGMT-SW | `192.168.99.10` | VLAN 99; Ubuntu, R1, R2 хоорондын Layer 2 холболт; Ansible inventory-д ороогүй |

## PC-ийн хаяглалт

| Host | Access switch | VLAN | IPv4 | Default gateway (HSRP) |
| :--- | :--- | :--- | :--- | :--- |
| PC1 | SW1 | 10 Finance | `192.168.10.11/24` | `192.168.10.1` |
| PC2 | SW1 | 10 Finance | `192.168.10.12/24` | `192.168.10.1` |
| PC3 | SW2 | 20 IT | `192.168.20.11/24` | `192.168.20.1` |
| PC4 | SW2 | 20 IT | `192.168.20.12/24` | `192.168.20.1` |
| PC5 | SW3 | 30 HR | `192.168.30.11/24` | `192.168.30.1` |
| PC6 | SW3 | 30 HR | `192.168.30.12/24` | `192.168.30.1` |

> UBUNTU нь GNS3 Cloud-ээр холбогдох тусдаа VM юм. [Portable project татах ба өөр компьютерт холбох заавар](../../gns3/README.md).

## Кабелийн mapping

| Төхөөрөмж 1 | Төхөөрөмж 2 |
| :--- | :--- |
| Ubuntu e0 | MGMT-SW e0/1 |
| R1 Gi0/0 | MGMT-SW e0/2 |
| R2 Gi0/0 | MGMT-SW e0/0 |
| R1 Gi1/0 | SW1 e0/0 |
| R2 Gi1/0 | SW1 e0/3 |
| R1 Gi2/0 | SW2 e0/0 |
| R2 Gi2/0 | SW2 e0/3 |
| R1 Gi3/0 | SW3 e0/0 |
| R2 Gi3/0 | SW3 e0/3 |
| SW1 e0/1 | PC1 e0 |
| SW1 e0/2 | PC2 e0 |
| SW2 e0/1 | PC3 e0 |
| SW2 e0/2 | PC4 e0 |
| SW3 e0/1 | PC5 e0 |
| SW3 e0/2 | PC6 e0 |

## Сүлжээний үндсэн ойлголтууд

- **VLAN:** хэрэглэгчдийг гурван логик сүлжээнд тусгаарлана.
- **Inter-VLAN routing:** router өөр дэд сүлжээнүүдийн хооронд packet дамжуулна.
- **HSRP:** R1, R2 нь виртуал gateway ашиглан нөөц чиглүүлэгчтэй ажиллана.
- **SSH:** Ansible IOS төхөөрөмжтэй удирдлагын холболт үүсгэх протокол.
- **ICMP:** Ubuntu ба PC хоорондын холболтыг шалгах боломжтой.
- **Access port:** PC холбогдох Ethernet порт; буруу VLAN оноогдсон эсэх, shutdown болсон эсэхийг систем шалгана.

## Хамаарах файлууд

- [Endpoint inventory](../../inventory/endpoints.json)
- [Ansible inventory жишээ](../../inventory/hosts.ini.example)
- [Ansible playbook](../../playbooks/)
- [GNS3 project татах ба импортлох заавар](../../gns3/)
- [Эцсийн холболтын raw log](../../reports/EXP11/final_connectivity.log)

Өөр лабораторид ашиглахдаа тухайн орчны төхөөрөмжийн IP, интерфейс, VLAN болон inventory-г дахин тохируулна. Төхөөрөмжийн лицензтэй image болон нууц үгийг repository-д оруулахгүй.
