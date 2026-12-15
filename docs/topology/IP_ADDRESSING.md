# Lab topology and addressing

![Actual GNS3 topology](GNS3_Topology.png)

The laboratory uses two routers, three managed access switches, one management switch, six virtual PCs and an Ubuntu controller. HSRP provides virtual gateways.

| Host | Switch | VLAN | IPv4 | Default gateway |
|---|---|---|---|---|
| PC1 | SW1 | 10 Finance | 192.168.10.11/24 | 192.168.10.1 |
| PC2 | SW1 | 10 Finance | 192.168.10.12/24 | 192.168.10.1 |
| PC3 | SW2 | 20 IT | 192.168.20.11/24 | 192.168.20.1 |
| PC4 | SW2 | 20 IT | 192.168.20.12/24 | 192.168.20.1 |
| PC5 | SW3 | 30 HR | 192.168.30.11/24 | 192.168.30.1 |
| PC6 | SW3 | 30 HR | 192.168.30.12/24 | 192.168.30.1 |

Use your local inventory to verify device management addresses; they may differ when importing the lab.
