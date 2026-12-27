import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import GlobalPayProviderService from "./service"

export default ModuleProvider(Modules.PAYMENT, {
  services: [GlobalPayProviderService],
})
