<div align="center">

# 🖧 GNS3 лабораторийн материал

**NETBLACKBOX — Сүлжээний хар хайрцаг**

[Төслийн нүүр хуудас](../README.md) · [Онлайн интерактив topology](https://oyuuka095-cell.github.io/NetworkBlackBox/#live-network-topology)

![Тайлбар схем](../docs/topology/NETBLACKBOX_GNS3_Topology_MN.png)

</div>

## Одоогоор байгаа материал

- [GNS3 бодит screenshot](../docs/topology/GNS3_Topology.png)
- [Монгол тайлбартай сүлжээний схем](../docs/topology/NETBLACKBOX_GNS3_Topology_MN.png)
- [Бүх төхөөрөмжийн IP, VLAN, HSRP gateway ба кабелийн mapping](../docs/topology/IP_ADDRESSING.md)

## GNS3 project файл нэмэх

Одоогоор эх GNS3 project файл эсвэл portable archive энэ хавтсанд байхгүй. Хэрэглэгч өөрийн компьютероос төслөө экспортолж, дахин ашиглагдах хувилбарыг оруулах шаардлагатай.

1. GNS3 дээр лабораторийн төслөө нээнэ.
2. Төслийг portable project хэлбэрээр export хийнэ, эсвэл эх GNS3 project-ийн тохирох файлуудыг бэлтгэнэ.
3. Archive-ийн агуулгыг шалгаж, Cisco IOS/IOU image, VM disk image, лиценз, нууц үг болон нууц токен ороогүйг нягтална.
4. Шалгасан project файлыг энэ `gns3/` хавтсанд нэмнэ.
5. Өөр төхөөрөмж дээр import хийхэд өөрийн лицензтэй image, тохирсон template болон сүлжээний холболт хэрэгтэйг тэмдэглэнэ.

Төслийн эх файлыг оруулаагүй байгаа нь одоогийн зураг, тайлбар, Dashboard болон хадгалсан туршилтын нотолгоог үзэхэд саад болохгүй.
