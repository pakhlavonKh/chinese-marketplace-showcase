"use client"

import { useMarketplaceLocale } from "@lib/i18n/context"
import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import Item from "@modules/cart/components/item"
import { Heading, Table } from "@modules/common/components/ui"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const { t } = useMarketplaceLocale()
  const items = cart?.items

  return (
    <div>
      <div className="pb-4 flex items-center">
        <Heading className="text-2xl font-bold text-slate-900">
          {t.cart.title}
        </Heading>
      </div>
      <Table>
        <Table.Header className="border-t-0">
          <Table.Row className="text-slate-500 text-xs uppercase tracking-wider">
            <Table.HeaderCell className="!pl-0">{t.cart.itemColumn}</Table.HeaderCell>
            <Table.HeaderCell></Table.HeaderCell>
            <Table.HeaderCell>{t.cart.quantityColumn}</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell">
              {t.cart.priceColumn}
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 text-right">
              {t.cart.totalColumn}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items
            ? [...items]
                .sort((a, b) =>
                  (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                )
                .map((item) => (
                  <Item
                    key={item.id}
                    item={item}
                    currencyCode={cart?.currency_code ?? "uzs"}
                  />
                ))
            : repeat(3).map((i) => <SkeletonLineItem key={i} />)}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate
