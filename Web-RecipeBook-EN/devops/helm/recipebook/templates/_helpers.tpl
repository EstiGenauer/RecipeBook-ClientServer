{{- define "recipebook.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "recipebook.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}

{{- define "recipebook.labels" -}}
app.kubernetes.io/name: {{ include "recipebook.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: tastes-from-home
helm.sh/chart: {{ include "recipebook.name" . }}-{{ .Chart.Version }}
{{- end }}

{{- define "recipebook.selectorLabels" -}}
app.kubernetes.io/name: {{ include "recipebook.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{- define "recipebook.backendSelectorLabels" -}}
{{ include "recipebook.selectorLabels" . }}
app.kubernetes.io/component: backend
{{- end }}

{{- define "recipebook.frontendSelectorLabels" -}}
{{ include "recipebook.selectorLabels" . }}
app.kubernetes.io/component: frontend
{{- end }}
