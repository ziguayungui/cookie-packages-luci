# SPDX-License-Identifier: MIT

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-wifi-manager
PKG_VERSION:=0.1.0
PKG_RELEASE:=12

LUCI_TITLE:=Wi-Fi Manager
LUCI_DESCRIPTION:=Manage Wi-Fi radios and interfaces inside LuCI
LUCI_URL:=https://github.com/ziguayungui/cookie-packages-luci
LUCI_MAINTAINER:=Wi-Fi Manager maintainers
LUCI_DEPENDS:=+luci-base +wifi-manager
LUCI_PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=Wi-Fi Manager maintainers

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
