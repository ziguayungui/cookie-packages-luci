# SPDX-License-Identifier: MIT

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-client-manager
PKG_VERSION:=0.1.0
PKG_RELEASE:=3

LUCI_TITLE:=Client Manager
LUCI_DESCRIPTION:=Device inventory and DHCP reservations inside LuCI
LUCI_URL:=https://github.com/ziguayungui/cookie-packages-luci
LUCI_DEPENDS:=+luci-base +client-manager +network-manager +client-access
LUCI_PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=Client Manager maintainers

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
