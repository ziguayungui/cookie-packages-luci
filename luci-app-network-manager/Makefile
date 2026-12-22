# SPDX-License-Identifier: MIT

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-network-manager
PKG_VERSION:=0.1.0
PKG_RELEASE:=12

LUCI_TITLE:=Network Manager
LUCI_DESCRIPTION:=Standalone network management inside LuCI
LUCI_URL:=https://github.com/ziguayungui/cookie-packages-luci
LUCI_MAINTAINER:=Network Manager maintainers
LUCI_DEPENDS:=+luci-base +network-manager
LUCI_PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=Network Manager maintainers

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
