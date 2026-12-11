"use client";
import { MinusIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import ProductImage from "@/components/ui/productImage";

import { useCart } from "@/context/cartContext";

export default function CheckoutCartItems() {
  const { items, updateItemQuantity, removeFromCart } = useCart();

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const lineTotal = item.price * item.quantity;

        function increase() {
          if (item.quantity < item.stock) {
            updateItemQuantity(item.key, item.quantity + 1);
          }
        }

        function decrease() {
          if (item.quantity > 1) {
            updateItemQuantity(item.key, item.quantity - 1);
          } else {
            removeFromCart(item.key);
          }
        }

        return (
          <div
            key={item.key}
            className="flex gap-3 border-b border-(--border-soft) pb-4"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-(--bg-soft)">
              <ProductImage
                product={item}
                compact
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-2 text-sm font-semibold text-(--text-primary)">
                  {item.name}
                </p>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.key)}
                  title="Eliminar producto"
                  aria-label="Eliminar producto"
                  className="-mr-1 -mt-0.5 flex-none rounded-lg p-1.5 text-(--text-muted) transition hover:bg-(--danger)/10 hover:text-(--danger) cursor-pointer"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>

              {item.color && (
                <p className="mt-0.5 text-xs text-(--text-muted)">
                  Color: <span className="capitalize">{item.color}</span>
                </p>
              )}

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex items-center rounded-lg border border-(--border-soft)">
                  <button
                    type="button"
                    onClick={decrease}
                    aria-label="Quitar uno"
                    className="flex h-7 w-7 items-center justify-center text-(--text-secondary) transition hover:bg-(--bg-soft) cursor-pointer"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-7 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={increase}
                    disabled={item.quantity >= item.stock}
                    aria-label="Agregar uno"
                    className="flex h-7 w-7 items-center justify-center text-(--text-secondary) transition hover:bg-(--bg-soft) disabled:opacity-40 cursor-pointer"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                <span className="text-sm font-semibold text-(--text-primary)">
                  ${lineTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
