<script setup>
import { Loader2 } from "lucide-vue-next"
import { Button } from '@/components/ui/button'
</script>

<template>
  <Button>
    <Loader2 class="mr-2 h-4 w-4 animate-spin" />
    Click me
  </Button>
</template>