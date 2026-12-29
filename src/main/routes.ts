// Bảng kênh IPC: nơi duy nhất quy định kênh nào tồn tại, ai được gọi và dữ liệu vào ra sao.
import * as s from '../shared/schemas'
import { ALL_ROLES, route } from './lib/route'
import * as auth from './modules/auth/auth.service'
import * as bookings from './modules/bookings/bookings.service'
import * as catalog from './modules/catalog/catalog.service'
import * as halls from './modules/halls/halls.service'
import * as invoices from './modules/invoices/invoices.service'
import * as regulations from './modules/regulations/regulations.service'
import * as reports from './modules/reports/reports.service'

// Vai trò theo SRS 2.3: tiếp nhận F01-F03, thanh toán F03-F04, quản lý F01-F06.
const RECEPTION = ['RECEPTIONIST', 'MANAGER'] as const
const CASHIER = ['CASHIER', 'MANAGER'] as const
const MANAGER = ['MANAGER'] as const

export const routes = {
  'auth:me': route({ roles: ALL_ROLES, input: s.empty, run: async (ctx) => ctx.user }),
  'auth:logout': route({
    roles: ALL_ROLES,
    input: s.empty,
    run: async (_ctx, _input, session) => {
      session.user = null
    }
  }),
  'auth:changePassword': route({ roles: ALL_ROLES, input: s.changePasswordInput, run: auth.changePassword }),

  'halls:list': route({ roles: ALL_ROLES, input: s.empty, run: halls.listHalls }),
  'halls:save': route({ roles: RECEPTION, input: s.hallInput, run: halls.saveHall }),
  'halls:remove': route({ roles: RECEPTION, input: s.idInput, run: (ctx, { id }) => halls.removeHall(ctx, id) }),
  'halls:availability': route({ roles: RECEPTION, input: s.availabilityInput, run: halls.hallAvailability }),

  'hallTypes:list': route({ roles: RECEPTION, input: s.empty, run: catalog.listHallTypes }),
  'hallTypes:save': route({ roles: MANAGER, input: s.hallTypeInput, run: catalog.saveHallType }),
  'hallTypes:remove': route({
    roles: MANAGER,
    input: s.idInput,
    run: (ctx, { id }) => catalog.removeHallType(ctx, id)
  }),
  'shifts:list': route({ roles: ALL_ROLES, input: s.empty, run: catalog.listShifts }),
  'shifts:save': route({ roles: MANAGER, input: s.shiftInput, run: catalog.saveShift }),
  'shifts:remove': route({ roles: MANAGER, input: s.idInput, run: (ctx, { id }) => catalog.removeShift(ctx, id) }),
  'dishes:list': route({ roles: RECEPTION, input: s.empty, run: catalog.listDishes }),
  'dishes:save': route({ roles: MANAGER, input: s.dishInput, run: catalog.saveDish }),
  'dishes:remove': route({ roles: MANAGER, input: s.idInput, run: (ctx, { id }) => catalog.removeDish(ctx, id) }),
  'services:list': route({ roles: RECEPTION, input: s.empty, run: catalog.listServices }),
  'services:save': route({ roles: MANAGER, input: s.serviceInput, run: catalog.saveService }),
  'services:remove': route({
    roles: MANAGER,
    input: s.idInput,
    run: (ctx, { id }) => catalog.removeService(ctx, id)
  }),

  'bookings:create': route({ roles: RECEPTION, input: s.bookingInput, run: bookings.createBooking }),
  'bookings:search': route({ roles: ALL_ROLES, input: s.bookingFilter, run: bookings.searchBookings }),
  'bookings:get': route({ roles: ALL_ROLES, input: s.idInput, run: (ctx, { id }) => bookings.getBooking(ctx, id) }),

  'invoices:preview': route({ roles: CASHIER, input: s.invoiceInput, run: invoices.previewInvoice }),
  'invoices:create': route({ roles: CASHIER, input: s.invoiceCreateInput, run: invoices.createInvoice }),
  'invoices:get': route({ roles: CASHIER, input: s.idInput, run: (ctx, { id }) => invoices.getInvoice(ctx, id) }),

  'reports:monthly': route({ roles: MANAGER, input: s.reportInput, run: reports.monthlyReport }),

  'regulations:get': route({ roles: MANAGER, input: s.empty, run: regulations.getRegulation }),
  'regulations:save': route({ roles: MANAGER, input: s.regulationInput, run: regulations.saveRegulation })
}

export type Routes = typeof routes
